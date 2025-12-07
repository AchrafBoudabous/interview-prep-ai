import React from 'react';
import ReactDOM from 'react-dom';

const CustomConfirm = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'warning' }) => {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'danger':
        return '⚠️';
      case 'warning':
        return '❓';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const modalContent = (
    <div className="modal-overlay" onClick={onClose}>
      <div className="custom-alert-modal" onClick={(e) => e.stopPropagation()}>
        <div className="alert-icon">{getIcon()}</div>
        <h3 className="alert-title">{title}</h3>
        <p className="alert-message">{message}</p>
        <div className="confirm-buttons">
          <button className="confirm-button cancel-button" onClick={onClose}>
            {cancelText}
          </button>
          <button className="confirm-button confirm-button-primary" onClick={handleConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(modalContent, document.body);
};

export default CustomConfirm;