/* ----------------------------------------------------
   OAK & OLIVE — HEADER NAVIGATION & CONTROLS COMPONENT
   Houses custom scroll indicators and sound rigs
   ---------------------------------------------------- */

import React, { useEffect, useState } from 'react';
import { SpatialAudio } from '../engine/audio.js';

export default function Header({ cartCount, onCartOpen }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAudioToggle = () => {
    const active = SpatialAudio.toggle();
    setAudioOn(active);
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`site-header ${isScrolled ? 'header-scrolled' : ''}`}>
      <div className="logo-wrap">
        <a href="#" className="logo-brand" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          OAK & OLIVE
        </a>
        <span className="logo-tag">MEDITERRANEAN-DECCANI CAFE</span>
      </div>

      <nav className="header-nav">
        <a href="#section-hero" className="nav-link" onClick={(e) => { e.preventDefault(); scrollToSection('section-hero'); }}>Home</a>
        <a href="#section-story" className="nav-link" onClick={(e) => { e.preventDefault(); scrollToSection('section-story'); }}>Brew</a>
        <a href="#section-menu" className="nav-link" onClick={(e) => { e.preventDefault(); scrollToSection('section-menu'); }}>Menu</a>
        <a href="#section-timeline" className="nav-link" onClick={(e) => { e.preventDefault(); scrollToSection('section-timeline'); }}>Timeline</a>
        <a href="#section-map" className="nav-link" onClick={(e) => { e.preventDefault(); scrollToSection('section-map'); }}>Outlets</a>
        <a href="#section-store" className="nav-link" onClick={(e) => { e.preventDefault(); scrollToSection('section-store'); }}>Beans</a>

        {/* Audio Dial Knob */}
        <div className="audio-rig-container">
          <div 
            className={`audio-dial ${audioOn ? 'audio-on' : ''}`}
            onClick={handleAudioToggle}
            title="Toggle spatial ambient acoustics dial"
          />
          <span className="audio-label">{audioOn ? 'Sound On' : 'Sound Off'}</span>
        </div>

        {/* Shopping bag trigger */}
        <button className="cart-trigger-btn" onClick={onCartOpen} aria-label="Open shopping cart">
          <svg className="cart-icon" viewBox="0 0 24 24">
            <path d="M17 18c-1.11 0-2 .89-2 2a2 2 0 0 0 2 2a2 2 0 0 0 2-2a2 2 0 0 0-2-2M7 18c-1.11 0-2 .89-2 2a2 2 0 0 0 2 2a2 2 0 0 0 2-2a2 2 0 0 0-2-2m10-3c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0 0 21.5 6H5.21l-.94-2H1v2h2l3.6 7.59l-1.35 2.45c-.16.28-.25.61-.25.96a2 2 0 0 0 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12z" />
          </svg>
          {cartCount > 0 && (
            <div className="cart-count">{cartCount}</div>
          )}
        </button>
      </nav>
    </header>
  );
}
