/* ----------------------------------------------------
   OAK & OLIVE — PRESS LOGOS & QUOTES COMPONENT
   Editorial quote blocks from major media outlets (Phase 8)
   ---------------------------------------------------- */

import React, { useState } from 'react';

const PRESS_DATA = {
  ad: { name: 'ARCHITECTURAL DIGEST', quote: 'A flawless architectural synthesis that frames rich red Deccani sandstone pillars inside a warm, modern minimalist Mediterranean home.' },
  gq: { name: 'GQ INDIA', quote: 'Oak & Olive sets a brand new Indian creative benchmark. Traced single origins meet high-end spatial auditory systems in a breathtaking digital environment.' },
  nie: { name: 'THE NEW INDIAN EXPRESS', quote: 'Their carbonated Iced Cranberry Coffee is a triumph, but the physical wood roastery courtyard makes you want to cozy up and stay forever.' },
  wcp: { name: 'WORLD COFFEE PORTAL', quote: 'Redefining the creative agency tier of flagship cafe websites. High-fidelity WebGL procedural modeling done with masterful restraint.' }
};

export default function PressMarquee() {
  const [activeOutlet, setActiveOutlet] = useState('ad');

  return (
    <section className="scroll-section press-section" id="section-press" style={{ minHeight: '60vh' }}>
      <div className="glass-panel" style={{ textAlign: 'center' }}>
        <span className="section-tag">Phase 08 // FEATURED EDITORIAL REVIEWS</span>
        
        <div className="quote-display-box" style={{ minHeight: '120px', display: 'flex', justifyContent: 'center', align: 'center', padding: '0 2rem' }}>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontStyle: 'italic', color: 'var(--color-walnut)', lineHeight: '1.5', maxWidth: '800px' }}>
            "{PRESS_DATA[activeOutlet].quote}"
          </p>
        </div>

        <div className="press-marquee-wrap">
          <div className="press-logos-marquee">
            {Object.entries(PRESS_DATA).map(([key, details]) => (
              <button
                key={key}
                className={`press-logo-btn ${activeOutlet === key ? 'active' : ''}`}
                onClick={() => setActiveOutlet(key)}
              >
                {details.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
