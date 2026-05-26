/* ----------------------------------------------------
   OAK & OLIVE — INTERACTIVE MAP DIRECTORY COMPONENT
   Controls 3D Map pin highlights and city popups
   ---------------------------------------------------- */

import React, { useState } from 'react';
import { InteractionSystem } from '../engine/interaction.js';

const CITY_DETAILS = {
  hyderabad: { name: 'Hyderabad Flagship', tag: 'A Heritage Courtyard', outlets: 2, hours: '08:00 AM - 11:30 PM', phone: '+91 40 2341 8596', address: 'Banjara Hills Rd 12, Hyderabad' },
  kolkata: { name: 'Kolkata Roastery', tag: 'Classic British-Indian Bungalow', outlets: 1, hours: '07:30 AM - 11:00 PM', phone: '+91 33 4004 7695', address: 'Hindustan Park, Gariahat, Kolkata' },
  delhi: { name: 'Delhi-NCR Pavilion', tag: 'Warm Terracotta Sandstone', outlets: 2, hours: '08:00 AM - 12:00 AM', phone: '+91 11 4165 9821', address: 'Khan Market, New Delhi' },
  bangalore: { name: 'Bangalore Canopy', tag: 'Lush Foliage Canopy garden', outlets: 2, hours: '08:00 AM - 11:30 PM', phone: '+91 80 4965 2351', address: 'Indiranagar, Bangalore' },
  mumbai: { name: 'Mumbai Sea-Lounge', tag: 'Art-Deco Sea Lounge', outlets: 1, hours: '09:00 AM - 12:00 AM', phone: '+91 22 2284 3596', address: 'Colaba, Mumbai' },
  jaipur: { name: 'Jaipur Haveli', tag: 'Porous Sandstone Plaster Haveli', outlets: 1, hours: '08:30 AM - 11:00 PM', phone: '+91 141 2365 7496', address: 'C-Scheme, Jaipur' },
  pune: { name: 'Pune Hills Sanctuary', tag: 'Warm Walnut Deck Sanctuary', outlets: 1, hours: '08:00 AM - 11:00 PM', phone: '+91 20 4125 8694', address: 'Koregaon Park, Pune' }
};

export default function MapDirectory() {
  const [selectedCity, setSelectedCity] = useState('hyderabad');

  const handleCitySelect = (key) => {
    setSelectedCity(key);
    
    // Actuate 3D Canvas facade movement & zoom
    InteractionSystem.actuateCitySelection(key);
  };

  return (
    <section className="scroll-section" id="section-map">
      <div className="glass-panel">
        <span className="section-tag">Phase 06 // NATIONAL OUTLET DIRECTORY</span>
        
        <div className="map-layout">
          <div className="cities-side">
            <h2 className="story-heading" style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Our Flagships</h2>
            <p className="story-text" style={{ marginBottom: '2rem', fontSize: '0.95rem' }}>
              We transform beautiful, historical homes into cozy roastery safe spaces. Click any city to pan the coordinate pins!
            </p>
            
            <div className="cities-list-menu">
              {Object.entries(CITY_DETAILS).map(([key, details]) => (
                <button
                  key={key}
                  className={`city-row-btn ${selectedCity === key ? 'active' : ''}`}
                  onClick={() => handleCitySelect(key)}
                >
                  <span>{key}</span>
                  <span className="city-count-badge">{details.outlets} {details.outlets === 1 ? 'Cafe' : 'Cafes'}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="map-card-popup">
            <div className="map-visual-visualizer" style={{ marginBottom: '2rem', width: '100%', height: '140px', borderRadius: '12px', background: 'rgba(63, 46, 37, 0.03)', border: '1px dashed rgba(63, 46, 37, 0.12)', display: 'flex', justifyContent: 'center', align: 'center', flexDirection: 'column', color: 'var(--color-olive)', textAlign: 'center' }}>
              {/* Spacer. The 3D Map pins render right below this viewport area */}
              <span style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Active WebGL Coordinates</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', color: 'var(--color-terracotta)', fontWeight: '600', marginTop: '0.25rem' }}>
                {selectedCity.toUpperCase()} • STABLE PIN LOCK
              </span>
            </div>

            <h3 className="popup-heading">{CITY_DETAILS[selectedCity].name}</h3>
            <p className="popup-tagline">{CITY_DETAILS[selectedCity].tag}</p>
            
            <div className="popup-detail-grid">
              <div>
                <h5 className="popup-label">Timings</h5>
                <span className="popup-value">{CITY_DETAILS[selectedCity].hours}</span>
              </div>
              <div>
                <h5 className="popup-label">Reservations</h5>
                <span className="popup-value">{CITY_DETAILS[selectedCity].phone}</span>
              </div>
            </div>

            <div>
              <h5 className="popup-label">Address</h5>
              <span className="popup-value" style={{ fontSize: '0.8rem' }}>{CITY_DETAILS[selectedCity].address}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
