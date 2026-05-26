/* ----------------------------------------------------
   OAK & OLIVE — BEANS STOREFRONT COMPONENT
   E-Commerce catalog shelves wired to shopping bag additions
   ---------------------------------------------------- */

import React from 'react';
import { InteractionSystem } from '../engine/interaction.js';

const PRODUCT_LIST = [
  { id: 'chikmagalur', name: 'Chikmagalur Terracotta Roast', notes: 'Honey sun-dried, sweet jasmine, clean citrus notes', price: 420 },
  { id: 'yirgacheffe', name: 'Premium Yirgacheffe microlot', notes: 'Earthy luxury, black tea floral aromas, crisp apricot', price: 580 },
  { id: 'honey_sun_dried', name: 'Golden-Hour Signature Blend', price: 480, notes: 'Toasted marshmallows, heavy bodies cocoa, cardamom spices' }
];

export default function Storefront({ onAddToCart }) {
  
  const handleAddToCart = (product) => {
    // Actuate spring jump mesh animation in Three.js
    InteractionSystem.actuateProductBagSpring(product.id);
    
    // Add item to stateful React cart
    onAddToCart({
      id: product.id,
      name: product.name,
      price: product.price
    });
  };

  return (
    <section className="scroll-section" id="section-store">
      <div className="glass-panel">
        <span className="section-tag">Phase 07 // ARTISANAL BEANS RETAIL</span>
        <h2 className="story-heading" style={{ marginBottom: '1rem' }}>E-Commerce Storefront</h2>
        <p className="story-text" style={{ maxWidth: '640px', marginBottom: '2.5rem' }}>
          Purchase our signature single origins. Adding items to your cart fires real-time 3D spring jumps on our WebGL storefront shelves!
        </p>

        <div className="storefront-grid">
          {PRODUCT_LIST.map((prod) => (
            <div key={prod.id} className="product-bag-card">
              <div className="product-image-box">
                <div className="product-canvas-mock">
                  <span className="product-canvas-label">{prod.name}</span>
                </div>
              </div>

              <div className="product-meta-wrap">
                <h3 className="prod-title">{prod.name}</h3>
                <p className="prod-notes">{prod.notes}</p>
                
                <div className="prod-footer">
                  <span className="prod-price">₹{prod.price}</span>
                  <button className="add-cart-btn" onClick={() => handleAddToCart(prod)}>
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
