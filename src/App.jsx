/* ----------------------------------------------------
   OAK & OLIVE — MAIN REACT APPLICATION COMPONENT
   Orchestrates WebGL, global states, and 8 scroll overlays
   ---------------------------------------------------- */

import React, { useState, useEffect } from 'react';
import WebGLCanvas from './components/WebGLCanvas.jsx';
import Preloader from './components/Preloader.jsx';
import Header from './components/Header.jsx';
import Menu from './components/Menu.jsx';
import Timeline from './components/Timeline.jsx';
import MapDirectory from './components/MapDirectory.jsx';
import Storefront from './components/Storefront.jsx';
import MiniCart from './components/MiniCart.jsx';
import BookingForm from './components/BookingForm.jsx';
import PressMarquee from './components/PressMarquee.jsx';

export default function App() {
  const [preloaderComplete, setPreloaderComplete] = useState(false);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeDish, setActiveDish] = useState(null);

  // Custom magnetic cursor coordination
  useEffect(() => {
    if (!preloaderComplete) return;

    const cursor = document.getElementById('custom-cursor');
    const glow = document.getElementById('cursor-glow');

    const handleMouseMove = (e) => {
      if (cursor && glow) {
        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;
        
        // slight lag delay on outer glow ring
        glow.animate({
          left: `${e.clientX}px`,
          top: `${e.clientY}px`
        }, { duration: 300, fill: 'forwards' });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [preloaderComplete]);

  // E-Commerce cart functions
  const handleAddToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        return prevCart.map((item) => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    
    // Automatically slide cart open to feel reactive
    setTimeout(() => {
      setIsCartOpen(true);
    }, 600);
  };

  const handleUpdateQty = (itemId, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(itemId);
      return;
    }
    setCart((prevCart) => 
      prevCart.map((item) => item.id === itemId ? { ...item, quantity: newQty } : item)
    );
  };

  const handleRemoveItem = (itemId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      {/* 1. Custom Soft Pointer Systems */}
      <div id="custom-cursor" className="custom-cursor" />
      <div id="cursor-glow" className="cursor-glow" />

      {/* 2. Cinematic Preloader screen */}
      {!preloaderComplete && (
        <Preloader onComplete={() => setPreloaderComplete(true)} />
      )}

      {/* 3. Non-Reactive 60 FPS WebGL backdrops */}
      <WebGLCanvas preloaderComplete={preloaderComplete} />

      {/* 4. Main HTML layers (visible once loader fades) */}
      {preloaderComplete && (
        <div className="app-container">
          
          <Header 
            cartCount={totalCartCount} 
            onCartOpen={() => setIsCartOpen(true)} 
          />

          <main>
            {/* PHASE 1: HERO OVERLAY */}
            <section className="scroll-section" id="section-hero">
              <div className="glass-panel" style={{ background: 'rgba(251, 248, 243, 0.45)' }}>
                <span className="section-tag">Phase 01 // WELCOME TO HOME</span>
                <h1 className="hero-title">
                  Oak & Olive <br />
                  <span className="text-highlight">Earthy Luxury, Modern Minimalism.</span>
                </h1>
                <p className="hero-description">
                  A warm, modern-Indian flagship roastery cafe inspired by the comfort and architecture of **Roastery Coffee House**. Tracing deep shadegrown single origins.
                </p>
                <div style={{ display: 'flex', gap: '1.5rem' }}>
                  <button 
                    className="add-cart-btn"
                    onClick={() => {
                      const menuSec = document.getElementById('section-menu');
                      if (menuSec) menuSec.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Explore Menu
                  </button>
                  <button 
                    className="add-cart-btn"
                    style={{ backgroundColor: 'transparent', border: '1px solid var(--color-charcoal)', color: 'var(--color-charcoal)' }}
                    onClick={() => {
                      const bookSec = document.getElementById('section-booking');
                      if (bookSec) bookSec.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Reserve Table
                  </button>
                </div>
              </div>
            </section>

            {/* PHASE 2: SIGNATURE STORIES */}
            <section className="scroll-section" id="section-story">
              <div className="glass-panel">
                <span className="section-tag">Phase 02 // THE PRECISION DRIPIPING</span>
                <div className="pourover-columns">
                  <div className="pourover-story">
                    <h3 className="story-heading">Trademark Brews</h3>
                    <p className="story-text">
                      We calibrate every drip extraction and flow density. Sourcing sweet, honey-sundried beans from shadow shade estates of Chikmagalur.
                    </p>
                    
                    <div className="bag-detail-card">
                      <span className="bag-note-title">Signature Blend Notes</span>
                      <h4 className="bag-note-desc">Honey Sun-Dried Jasmine notes</h4>
                    </div>
                  </div>
                  <div>
                    {/* Blank spacing for WebGL pour-over decanter models */}
                  </div>
                </div>
              </div>
            </section>

            {/* PHASE 3: STONE WATER FOUNTAIN RADAR */}
            <section className="scroll-section" id="section-fountain">
              <div className="glass-panel">
                <div className="radar-grid">
                  <div className="radar-indicator-wrap">
                    <div className="radar-circle" />
                    <div className="radar-circle" />
                    <div className="radar-circle" />
                    <div className="radar-center-core" />
                  </div>
                  
                  <div>
                    <span className="section-tag">Phase 03 // ACOUSTIC RADAR</span>
                    <h3 className="story-heading">Courtyard Fountains</h3>
                    <p className="story-text">
                      Tune in your ears. Our water acoustics are fully spatialized. As your camera scrolls near the fountain basin, splash sounds pan naturally relative to your ears.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* PHASE 4: THE MENU */}
            <Menu onSelectDish={(dish) => setActiveDish(dish)} />

            {/* PHASE 5: BEAN TIMELINE */}
            <Timeline />

            {/* PHASE 6: INTERACTIVE COORDINATE MAP */}
            <MapDirectory />

            {/* PHASE 7: E-COMMERCE PRODUCTS STORE */}
            <Storefront onAddToCart={handleAddToCart} />

            {/* PHASE 7.5: WEEKEND CALENDAR RESERVATION */}
            <BookingForm />

            {/* PHASE 8: PRESS LOGOS MARQUEE */}
            <PressMarquee />

          </main>

          {/* SITE FOOTER */}
          <footer className="site-footer">
            <div className="footer-wrap">
              <p className="footer-copy">© 2026 OAK & OLIVE. ALL RIGHTS RESERVED • ROASTERY COFFEE HOUSE INSPIRATION.</p>
              <p className="footer-metric">CONSTANT 60 FPS • NATIVE WEB AUDIO • PCSS SHADOW SHIFTS</p>
            </div>
          </footer>

          {/* Slide-out Shopping Mini-Cart */}
          <MiniCart 
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
          />

          {/* Dish Specs Specification Details Modal */}
          {activeDish && (
            <div className={`modal-backdrop ${activeDish ? 'open' : ''}`} onClick={() => setActiveDish(null)}>
              <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={() => setActiveDish(null)}>✕</button>
                <div className="modal-header">
                  <h3 className="modal-title">{activeDish.name}</h3>
                  <div className="modal-price">₹{activeDish.price}</div>
                </div>
                
                <p className="modal-desc">{activeDish.desc}</p>
                
                <div className="modal-specs-list">
                  <div className="spec-row">
                    <span className="spec-key">Extraction Yield</span>
                    <span className="spec-val">19.4% precision TDS</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-key">Origin Profile</span>
                    <span className="spec-val">Shadegrown Chikmagalur Microlots</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-key">Nutritional Energy</span>
                    <span className="spec-val">120 Kcal organic base</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-key">Flavor Notes</span>
                    <span className="spec-val">{activeDish.isStar ? 'Cranberry nectar, honey sweetness' : 'Toasted cocoa, walnut fiber'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </>
  );
}
