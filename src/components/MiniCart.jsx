/* ----------------------------------------------------
   OAK & OLIVE — MINI SHOPPING CART COMPONENT
   Slides in from right side, maps Rupees checkout flows
   ---------------------------------------------------- */

import React from 'react';
import confetti from 'canvas-confetti';

export default function MiniCart({ isOpen, onClose, cartItems, onUpdateQty, onRemoveItem, onClearCart }) {
  
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    
    // Launch secure premium gold-terracotta confetti shower!
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#c85c43', '#dfb15b', '#3f2e25', '#f5eedf']
    });

    alert(`🌟 SECURE GATEWAY CONNECTED 🌟\n\nCheckout initialized for your premium selection of specialty coffee beans.\n\nSubtotal: ₹${subtotal.toLocaleString('en-IN')}\n\nThank you for choosing Oak & Olive!`);
    onClearCart();
    onClose();
  };

  return (
    <>
      <div 
        className={`cart-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />
      <div className={`mini-cart-panel ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h3 className="cart-title">Your Selection</h3>
          <button className="close-cart-btn" onClick={onClose} aria-label="Close cart">✕</button>
        </div>

        <div className="cart-items-wrapper">
          {cartItems.length === 0 ? (
            <p className="empty-cart-text">No items selected yet. Explore our single origin coffee roasts below.</p>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="cart-item-row">
                <div className="cart-item-thumb">
                  {item.id === 'chikmagalur' ? 'CH' : item.id === 'yirgacheffe' ? 'YG' : 'HN'}
                </div>
                
                <div className="cart-item-meta">
                  <h4 className="cart-item-name">{item.name}</h4>
                  <span className="cart-item-price">₹{item.price}</span>
                </div>

                <div className="cart-qty-rig">
                  <button className="qty-btn" onClick={() => onUpdateQty(item.id, item.quantity - 1)}>-</button>
                  <span className="qty-val">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => onUpdateQty(item.id, item.quantity + 1)}>+</button>
                </div>

                <button 
                  className="remove-item-btn"
                  onClick={() => onRemoveItem(item.id)}
                  aria-label="Remove item"
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-subtotal-row">
              <span className="subtotal-label">Subtotal</span>
              <span className="subtotal-val">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            
            <button className="checkout-btn" onClick={handleCheckout}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
