import React from 'react';

export default function App() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#050b1a',
      color: 'white',
      fontFamily: 'Arial',
      textAlign: 'center',
      padding: '30px 15px'
    }}>
      <h1 style={{color: '#00aaff'}}>
        PRO EXP GAMING
      </h1>

      <p>WELCOME TO THE GAMING COMMUNITY</p>

      <h2>LEVEL UP YOUR GAME</h2>

      <p>Meet gamers. Share experiences. Become a PRO.</p>

      <button style={{
        background: '#008cff',
        color: 'white',
        padding: '14px 30px',
        border: 'none',
        borderRadius: '8px',
        fontSize: '17px'
      }}>
        JOIN THE COMMUNITY
      </button>
    </div>
  );
}
