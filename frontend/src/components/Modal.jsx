import React from 'react';

const Modal = ({ isOpen, onClose, title, message, icon, tip, actions }) => {
  if (!isOpen) return null;

  return (
    <div className="custom-modal-overlay" onClick={onClose}>
      <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
        {icon && <div className="modal-icon">{icon}</div>}
        {title && <h2 className="modal-title">{title}</h2>}
        {message && <p className="modal-message">{message}</p>}
        {tip && <div className="modal-tip">{tip}</div>}
        <div className="modal-actions">
          {actions || (
            <button className="modal-button modal-button-primary" onClick={onClose}>
              Got it!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;