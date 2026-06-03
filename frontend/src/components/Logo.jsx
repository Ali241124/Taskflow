import React from 'react';

const Logo = ({ className = "w-8 h-8" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" fill="#004ccd" />
    <path 
      d="M8 12.5L11 15.5L16.5 9" 
      stroke="white" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);

export default Logo;
