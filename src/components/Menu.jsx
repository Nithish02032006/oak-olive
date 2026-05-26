/* ----------------------------------------------------
   OAK & OLIVE — INTERACTIVE MENU OVERLAY COMPONENT
   Connects 2D grid interactions directly to WebGL engine
   ---------------------------------------------------- */

import React, { useState } from 'react';
import { InteractionSystem } from '../engine/interaction.js';

const MENU_DATA = {
  signature: [
    { id: 'cranberry_coffee', name: 'Signature Iced Cranberry Coffee', price: 320, desc: 'Trademark carbonated cranberry nectar poured over cold-dripped Chikmagalur house blend.', isStar: true },
    { id: 'hot_chocolate', name: 'Flamed Marshmallow Hot Chocolate', price: 290, desc: 'Rich Belgian cocoa topped with thick speckled vanilla marshmallow flamed live.', isMarsh: true }
  ],
  espresso: [
    { id: 'cardamom_latte', name: 'Deccani Cardamom Latte', price: 240, desc: 'Artisanal double espresso shot sweetened with green cardamom pod reduction.', isEspresso: true },
    { id: 'pour_over', name: 'Honey Sun-Dried Pour-Over', price: 280, desc: 'Chikmagalur microlot hand-dripped over ice with delicate jasmine citrus undertones.', isPourOver: true }
  ],
  bakehouse: [
    { id: 'flaky_croissant', name: 'Laminated Butter Croissant', price: 180, desc: 'Flaky 27-layer butter croissant baked crispy in-house daily.', isCroissant: true },
    { id: 'burnt_cheesecake', name: 'Basque Burnt Cheesecake', price: 310, desc: 'Caramelized crust with a rich, molten cream cheese center.', isStar: true }
  ],
  kitchen: [
    { id: 'wild_mushroom', name: 'Wild Mushroom Sourdough Tartine', price: 380, desc: 'Creamy local porchini & button mushrooms atop toasted artisanal house sourdough.' },
    { id: 'burrata_salad', name: 'Pomegranate Olive Burrata', price: 420, desc: 'Creamy burrata ball served with Kalamata olives, pomegranate seeds, and basil oil.' }
  ]
};

export default function Menu({ onSelectDish }) {
  const [activeCategory, setActiveCategory] = useState('signature');

  // Trigger real-time 3D canvas rendering adjustments on hover!
  const handleMouseEnter = (item) => {
    if (item.isMarsh) {
      InteractionSystem.actuateMarshmallowTorch(true);
    } else if (item.isEspresso) {
      InteractionSystem.actuateEspressoSteam(true);
    } else if (item.isCroissant) {
      InteractionSystem.actuateCroissantBake(true);
    } else if (item.isStar) {
      InteractionSystem.actuateCranberryFluid(true);
    }
  };

  const handleMouseLeave = (item) => {
    if (item.isMarsh) {
      InteractionSystem.actuateMarshmallowTorch(false);
    } else if (item.isEspresso) {
      InteractionSystem.actuateEspressoSteam(false);
    } else if (item.isCroissant) {
      InteractionSystem.actuateCroissantBake(false);
    } else if (item.isStar) {
      InteractionSystem.actuateCranberryFluid(false);
    }
  };

  return (
    <section className="scroll-section" id="section-menu">
      <div className="glass-panel">
        <span className="section-tag">Phase 04 // THE GOURMET HIERARCHY</span>
        <h2 className="story-heading" style={{ marginBottom: '1rem' }}>Artisanal Brews & Slow Food</h2>
        <p className="story-text" style={{ marginBottom: '2.5rem', maxWidth: '640px' }}>
          Every extraction and laminating roll at Oak & Olive is timed with absolute precision. Hover over items to light wands, torch foams, or spotlight bakery cases!
        </p>

        {/* Category anchors */}
        <div className="menu-sections-nav">
          <button 
            className={`menu-nav-btn ${activeCategory === 'signature' ? 'active' : ''}`}
            onClick={() => setActiveCategory('signature')}
          >
            Signature Specials
          </button>
          <button 
            className={`menu-nav-btn ${activeCategory === 'espresso' ? 'active' : ''}`}
            onClick={() => setActiveCategory('espresso')}
          >
            Specialty Espresso
          </button>
          <button 
            className={`menu-nav-btn ${activeCategory === 'bakehouse' ? 'active' : ''}`}
            onClick={() => setActiveCategory('bakehouse')}
          >
            Gourmet Bakehouse
          </button>
          <button 
            className={`menu-nav-btn ${activeCategory === 'kitchen' ? 'active' : ''}`}
            onClick={() => setActiveCategory('kitchen')}
          >
            All-Day Bistro
          </button>
        </div>

        {/* Menu Items */}
        <div className="menu-items-grid">
          {MENU_DATA[activeCategory].map((item) => (
            <div 
              key={item.id} 
              className="menu-item-row"
              onMouseEnter={() => handleMouseEnter(item)}
              onMouseLeave={() => handleMouseLeave(item)}
              onClick={() => onSelectDish(item)}
            >
              <div className="menu-item-left">
                <h4 className="menu-item-title">
                  {item.name} {item.isStar && <span className="gold-glow">★</span>}
                </h4>
                <p className="menu-item-desc">{item.desc}</p>
              </div>
              <span className="menu-item-price">₹{item.price}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
