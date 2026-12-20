const express = require("express");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);
const bcrypt = require("bcryptjs");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const crypto = require("node:crypto");
const path = require("node:path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const NODE_ENV = process.env.NODE_ENV || "development";
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error("Set SESSION_SECRET to a random value of at least 32 characters.");
}

const dataDir = process.env.DATA_DIR || path.join(__dirname, "data");
require("node:fs").mkdirSync(dataDir, { recursive: true });
const db = new sqlite3.Database(path.join(dataDir, "community.sqlite"));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
});

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));

app.use(session({
  name: "peg.sid",
  store: new SQLiteStore({ db: "sessions.sqlite", dir: dataDir, concurrentDB: true }),
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many attempts. Please wait 15 minutes and try again." }
});

function issueCsrf(req) {
  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  return req.session.csrfToken;
}
function checkCsrf(req, res, next) {
  const sent = req.get("x-csrf-token") || req.body.csrfToken;
  const sentBuf = Buffer.from(String(sent || ""));
  const expectedBuf = Buffer.from(String(req.session.csrfToken || ""));
  if (!sent || !req.session.csrfToken || sentBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sentBuf, expectedBuf)) {
    return res.status(403).json({ error: "Security token expired. Refresh the page and try again." });
  }
  next();
}
function validEmail(email) {
  return typeof email === "string" && email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.get("/api/csrf", (req, res) => res.json({ csrfToken: issueCsrf(req) }));
app.get("/api/me", (req, res) => {
  res.json({ user: req.session.user ? { email: req.session.user.email } : null });
});

app.post("/api/register", authLimiter, checkCsrf, async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!validEmail(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (password.length < 12 || password.length > 128) {
    return res.status(400).json({ error: "Use a password between 12 and 128 characters." });
  }
  try {
    const hash = await bcrypt.hash(password, 12);
    db.run("INSERT INTO users (email, password_hash) VALUES (?, ?)", [email, hash], function (err) {
      if (err) {
        if (String(err.message).includes("UNIQUE")) return res.status(409).json({ error: "An account with that email already exists." });
        return res.status(500).json({ error: "Unable to create account right now." });
      }
      req.session.regenerate((sessionErr) => {
        if (sessionErr) return res.status(500).json({ error: "Unable to start your session." });
        req.session.user = { id: this.lastID, email };
        req.session.csrfToken = crypto.randomBytes(32).toString("hex");
        req.session.save(saveErr => {
          if (saveErr) return res.status(500).json({ error: "Unable to save your session." });
          res.json({ user: { email }, csrfToken: req.session.csrfToken });
        });
      });
    });
  } catch {
    res.status(500).json({ error: "Unable to create account right now." });
  }
});

app.post("/api/login", authLimiter, checkCsrf, (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  db.get("SELECT id, email, password_hash FROM users WHERE email = ?", [email], async (err, user) => {
    if (err) return res.status(500).json({ error: "Login is temporarily unavailable." });
    const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
    if (!ok) return res.status(401).json({ error: "Email or password is incorrect." });
    req.session.regenerate(sessionErr => {
      if (sessionErr) return res.status(500).json({ error: "Unable to start your session." });
      req.session.user = { id: user.id, email: user.email };
      req.session.csrfToken = crypto.randomBytes(32).toString("hex");
      req.session.save(saveErr => {
        if (saveErr) return res.status(500).json({ error: "Unable to save your session." });
        res.json({ user: { email: user.email }, csrfToken: req.session.csrfToken });
      });
    });
  });
});

app.post("/api/logout", checkCsrf, (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: "Unable to log out." });
    res.clearCookie("peg.sid", { httpOnly: true, sameSite: "lax", secure: NODE_ENV === "production" });
    res.json({ ok: true });
  });
});

app.use(express.static(path.join(__dirname, "public")));
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`PRO EXP GAMING running on port ${PORT}`));