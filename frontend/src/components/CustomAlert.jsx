import React from 'react';
import ReactDOM from 'react-dom';

const CustomAlert = ({ isOpen, onClose, title, message, type = 'info', confirmText = 'OK' }) => {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  const modalContent = (
    <div className="modal-overlay" onClick={onClose}>
      <div className="custom-alert-modal" onClick={(e) => e.stopPropagation()}>
        <div className="alert-icon">{getIcon()}</div>
        <h3 className="alert-title">{title}</h3>
        <p className="alert-message">{message}</p>
        <button className="alert-button" onClick={onClose}>
          {confirmText}
        </button>
      </div>
    </div>
  );

  return ReactDOM.createPortal(modalContent, document.body);
};

export default CustomAlert;