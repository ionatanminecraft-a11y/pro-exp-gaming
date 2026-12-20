
import React from 'react';

export default function App() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#050b1a',
      color: 'white',
      fontFamily: 'Arial',
      textAlign: 'center',
      padding: '40px 20px'
    }}>
      <h1 style={{
        color: '#00aaff',
        fontSize: '38px',
        textShadow: '0 0 20px #008cff'
      }}>
        PRO EXP GAMING
      </h1>

      <p>WELCOME TO THE ULTIMATE GAMING COMMUNITY</p>

      <div style={{
        maxWidth: '400px',
        margin: '40px auto',
        padding: '25px',
        border: '1px solid #008cff',
        borderRadius: '15px',
        background: '#101b35'
      }}>
        <h2>JOIN THE COMMUNITY</h2>
        <p>Gaming • Friends • Competition</p>
        <button style={{
          background: '#008cff',
          color: 'white',
          padding: '14px 30px',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px'
        }}>
          COMING SOON
        </button>
      </div>
    </div>
  );
}
