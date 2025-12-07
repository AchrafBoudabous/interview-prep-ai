import React from 'react';

const KeyboardShortcutsHelp = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { keys: ['G'], description: 'Generate questions' },
    { keys: ['R'], description: 'Reset form' },
    { keys: ['F'], description: 'View favorites' },
    { keys: ['H'], description: 'View history' },
    { keys: ['D'], description: 'Toggle dark mode' },
    { keys: ['P'], description: 'Open profile' },
    { keys: ['?'], description: 'Show this help' },
    { keys: ['Esc'], description: 'Close modals' },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="shortcuts-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⌨️ Keyboard Shortcuts</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="shortcuts-content">
          <p className="shortcuts-intro">
            Use these keyboard shortcuts to navigate PrepAI faster:
          </p>

          <div className="shortcuts-list">
            {shortcuts.map((shortcut, index) => (
              <div key={index} className="shortcut-item">
                <div className="shortcut-keys">
                  {shortcut.keys.map((key, idx) => (
                    <kbd key={idx} className="shortcut-key">{key}</kbd>
                  ))}
                </div>
                <span className="shortcut-description">{shortcut.description}</span>
              </div>
            ))}
          </div>

          <p className="shortcuts-note">
            💡 Tip: Shortcuts don't work when typing in text fields
          </p>
        </div>
      </div>
    </div>
  );
};

export default KeyboardShortcutsHelp;