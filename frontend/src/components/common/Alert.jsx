import React from 'react';
import './Alert.css';

const Alert = ({ 
  type = 'info', 
  message, 
  onClose, 
  autoClose = false, 
  duration = 5000,
  className = '' 
}) => {
  React.useEffect(() => {
    if (autoClose && onClose) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose, duration]);

  if (!message) return null;

  const getAlertIcon = () => {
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

  return (
    <div className={`alert alert-${type} ${className}`} role="alert">
      <div className="alert-content">
        <span className="alert-icon">{getAlertIcon()}</span>
        <span className="alert-message">{message}</span>
      </div>
      {onClose && (
        <button 
          className="alert-close" 
          onClick={onClose}
          aria-label="Close alert"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default Alert;