/* ----------------------------------------------------
   OAK & OLIVE — RESERVATION BOOKING FORM COMPONENT
   Weekend roastery calendars schedules slots (Phase 7.5)
   ---------------------------------------------------- */

import React, { useState } from 'react';

export default function BookingForm() {
  const [formData, setFormData] = useState({ name: '', email: '', date: '', time: '', guests: '2' });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.date || !formData.time) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setIsSubmitted(true);
    }, 1400); // Premium organic loading pause
  };

  return (
    <section className="scroll-section" id="section-booking" style={{ minHeight: '85vh' }}>
      <div className="glass-panel">
        <span className="section-tag">Phase 07.5 // CAFE TABLE RESERVATIONS</span>
        
        <div className="booking-form-wrap">
          <div>
            <h2 className="story-heading" style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Reserve a Plinth</h2>
            <p className="story-text" style={{ fontSize: '0.95rem', marginBottom: '2rem' }}>
              Enjoy our signature Siphon masterclass or secure a quiet, shady alcove in our terracotta courtyard. All reservations synchronize automatically.
            </p>
            
            <div className="events-list-wrap" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid rgba(63, 46, 37, 0.06)', paddingBottom: '0.75rem' }}>
                <span className="event-date" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--color-terracotta)', fontWeight: '600' }}>MAY 30</span>
                <div>
                  <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--color-walnut)' }}>Siphon & Pour-Over Masterclass</h4>
                  <p style={{ fontSize: '0.75rem', color: '#7c7771' }}>Weekly masterclass detailing temperature profiling and TDS calibrations.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <span className="event-date" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--color-terracotta)', fontWeight: '600' }}>JUN 06</span>
                <div>
                  <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--color-walnut)' }}>Acoustic Sundown Strings</h4>
                  <p style={{ fontSize: '0.75rem', color: '#7c7771' }}>Sitar-synth ambient loops overlooking stone water fountains.</p>
                </div>
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--color-white)', borderRadius: '20px', padding: '2.5rem', border: '1px solid rgba(63, 46, 37, 0.08)' }}>
            {isSubmitted ? (
              <div className="booking-success-card">
                <div className="success-icon">✓</div>
                <h3 className="success-title">Booking Secured</h3>
                <p className="success-desc">
                  Welcome to the home of specialty coffee, **{formData.name}**.<br/><br/>
                  Your table for **{formData.guests} guests** on **{formData.date}** at **{formData.time}** is confirmed. We have sent reservation codes to **{formData.email}**.
                </p>
              </div>
            ) : (
              <form className="booking-form" onSubmit={handleSubmit}>
                <div className="input-group">
                  <label className="input-label">Full Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Email Address</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="input-group">
                    <label className="input-label">Select Date</label>
                    <input 
                      type="date" 
                      className="form-input"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Select Time</label>
                    <input 
                      type="time" 
                      className="form-input"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Number of Guests</label>
                  <select 
                    className="form-input"
                    value={formData.guests}
                    onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                  >
                    <option value="1">1 Guest</option>
                    <option value="2">2 Guests</option>
                    <option value="4">4 Guests</option>
                    <option value="6">6 Guests</option>
                  </select>
                </div>

                <button type="submit" className="submit-booking-btn" disabled={loading}>
                  {loading ? 'Securing Slot...' : 'Request Table Code'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
