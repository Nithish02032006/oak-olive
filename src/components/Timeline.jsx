/* ----------------------------------------------------
   OAK & OLIVE — TIMELINE PIPELINE COMPONENT
   Exposes bean-to-brew card details (Phase 5)
   ---------------------------------------------------- */

import React, { useState } from 'react';

const TIMELINE_DATA = [
  { step: '01', title: 'Origin Sprout', desc: 'Sourced from the historic, high-altitude shade estates of Chikmagalur, growing amidst orange orchards.' },
  { step: '02', title: 'Roasting Craft', desc: 'Slow roasted in a bespoke Giesen drum roaster to perfectly preserve the sweet honey undertones.' },
  { step: '03', title: 'Precision Brew', desc: 'Hand-brewed at an exact 93.4°C through V60 ceramic drippers with custom water profiling.' },
  { step: '04', title: 'Final Extraction', desc: 'Served in porous clay-glazed ceramics alongside hot cardamoms or carbonated cranberry nectar.' }
];

export default function Timeline() {
  const [selectedNode, setSelectedNode] = useState(0);

  return (
    <section className="scroll-section" id="section-timeline">
      <div className="glass-panel">
        <span className="section-tag">Phase 05 // BEAN TO CUP PIPELINE</span>
        <h2 className="story-heading" style={{ marginBottom: '3rem' }}>Traced Sourcing Timelines</h2>
        
        <div className="timeline-track">
          {TIMELINE_DATA.map((node, idx) => (
            <div 
              key={node.step}
              className={`timeline-node ${selectedNode === idx ? 'active' : ''}`}
              onClick={() => setSelectedNode(idx)}
            >
              <div className="timeline-icon-box">
                <span style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', color: selectedNode === idx ? 'var(--color-terracotta)' : 'var(--color-olive)' }}>
                  {node.step}
                </span>
              </div>
              <span className="timeline-step-num">Step {node.step}</span>
              <h4 className="timeline-step-title">{node.title}</h4>
            </div>
          ))}
        </div>

        <div className="bag-detail-card" style={{ marginTop: '4rem', padding: '2rem 0 0 2rem', borderColor: 'var(--color-olive)' }}>
          <span className="bag-note-title" style={{ fontSize: '0.7rem' }}>TRACING THE DETAILS</span>
          <h4 className="bag-note-desc" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', fontFamily: 'var(--font-serif)' }}>
            {TIMELINE_DATA[selectedNode].title} Pipeline
          </h4>
          <p style={{ color: '#5c5852', fontSize: '0.95rem', maxWidth: '680px' }}>
            {TIMELINE_DATA[selectedNode].desc}
          </p>
        </div>
      </div>
    </section>
  );
}
