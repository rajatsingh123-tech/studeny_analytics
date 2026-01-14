import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ size = 'medium', color = '#1976d2', className = '' }) => {
  const sizeClass = {
    small: 'spinner-small',
    medium: 'spinner-medium',
    large: 'spinner-large'
  }[size];

  return (
    <div className={`loading-spinner ${sizeClass} ${className}`}>
      <div className="spinner" style={{ borderTopColor: color }}>
        <div className="spinner-inner"></div>
      </div>
      {size === 'large' && (
        <div className="loading-text" style={{ color }}>
          Loading...
        </div>
      )}
    </div>
  );
};

export const PageLoader = ({ message = 'Loading...' }) => {
  return (
    <div className="page-loader">
      <div className="loader-content">
        <div className="spinner spinner-large">
          <div className="spinner-inner"></div>
        </div>
        <div className="loader-message">{message}</div>
      </div>
    </div>
  );
};

export const ContentLoader = ({ height = 200 }) => {
  return (
    <div className="content-loader" style={{ height: `${height}px` }}>
      <div className="shimmer"></div>
    </div>
  );
};

export const ButtonLoader = ({ size = 'medium' }) => {
  const buttonSize = {
    small: 'btn-loader-sm',
    medium: 'btn-loader-md',
    large: 'btn-loader-lg'
  }[size];

  return (
    <div className={`button-loader ${buttonSize}`}>
      <div className="btn-spinner"></div>
    </div>
  );
};

export default LoadingSpinner;