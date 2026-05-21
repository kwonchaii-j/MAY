import React from 'react';
import { ClothingCategory } from '../types';

interface ClothingIconProps {
  category: ClothingCategory;
  colorHex: string;
  className?: string;
  size?: number;
}

export const ClothingIcon: React.FC<ClothingIconProps> = ({
  category,
  colorHex,
  className = '',
  size = 64,
}) => {
  // Safe hex color check
  const fill = colorHex || '#cbd5e1';

  // Return custom stylish minimal SVGs
  switch (category) {
    case 'top':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Collar/neck cut out */}
          <path
            d="M30 20 H70 L75 35 L62 38 L50 28 L38 38 L25 35 L30 20 Z"
            fill="#e2e8f0"
          />
          {/* Main Shirt torso & sleeves */}
          <path
            d="M30 20 L20 35 L28 42 L35 32 V85 H65 V32 L72 42 L80 35 L70 20 H30 Z"
            fill={fill}
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Shirt Details (pocket or lines) */}
          <line x1="50" y1="28" x2="50" y2="85" stroke="#1e293b" strokeWidth="2.5" strokeDasharray="3 3" />
          <rect x="55" y="42" width="10" height="12" rx="1" fill="none" stroke="#1e293b" strokeWidth="2" />
        </svg>
      );

    case 'bottom':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Pants */}
          <path
            d="M32 15 H68 V38 L75 85 H54 L50 48 L46 85 H25 L32 38 Z"
            fill={fill}
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Belt Loops & waistband detail */}
          <line x1="32" y1="23" x2="68" y2="23" stroke="#1e293b" strokeWidth="2.5" />
          <path d="M42 15 V23 M58 15 V23 M50 15 V33" stroke="#1e293b" strokeWidth="2" />
          {/* Pockets */}
          <path d="M35 15 C35 25 40 28 40 28 M65 15 C65 25 60 28 60 28" stroke="#1e293b" strokeWidth="2" />
        </svg>
      );

    case 'outer':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Outer Jacket / Coat */}
          <path
            d="M30 15 H70 L82 35 L72 40 L68 30 V85 H32 V30 L28 40 L18 35 L30 15 Z"
            fill={fill}
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Lapels / Collar opening */}
          <path
            d="M30 15 L50 45 L70 15"
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Buttons and Pockets */}
          <circle cx="43" cy="55" r="2.5" fill="#1e293b" />
          <circle cx="43" cy="67" r="2.5" fill="#1e293b" />
          <rect x="35" y="70" width="10" height="7" rx="1" fill="none" stroke="#1e293b" strokeWidth="2" />
          <rect x="55" y="70" width="10" height="7" rx="1" fill="none" stroke="#1e293b" strokeWidth="2" />
        </svg>
      );

    case 'dress':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Dress Body */}
          <path
            d="M35 15 H65 L70 32 L82 85 H18 L30 32 Z"
            fill={fill}
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Neck curve & waist strap */}
          <path d="M42 15 C45 20 55 20 58 15" stroke="#1e293b" strokeWidth="2" />
          <path d="M30 42 Q50 38 70 42" stroke="#1e293b" strokeWidth="2.5" fill="none" />
          {/* Pleats / Skirt lines */}
          <line x1="35" y1="42" x2="28" y2="85" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="2 2" />
          <line x1="50" y1="40" x2="50" y2="85" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="2 2" />
          <line x1="65" y1="42" x2="72" y2="85" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      );

    case 'shoes':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Custom pair of beautiful flats/maryjanes */}
          {/* Left Shoe */}
          <path
            d="M15 62 C15 52 28 45 42 45 C46 45 48 55 45 68 C42 75 22 75 15 62 Z"
            fill={fill}
            stroke="#1e293b"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Left heel/strap */}
          <path d="M28 47 Q35 55 41 55" stroke="#1e293b" strokeWidth="2" />
          <circle cx="38" cy="54" r="1.5" fill="#1e293b" />

          {/* Right Shoe */}
          <path
            d="M55 62 C55 52 68 45 82 45 C86 45 88 55 85 68 C82 75 62 75 55 62 Z"
            fill={fill}
            stroke="#1e293b"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Right heel/strap */}
          <path d="M68 47 Q75 55 81 55" stroke="#1e293b" strokeWidth="2" />
          <circle cx="78" cy="54" r="1.5" fill="#1e293b" />
        </svg>
      );

    case 'accessory':
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Elegant Handbag */}
          {/* Bag Body */}
          <path
            d="M25 40 H75 L80 80 H20 L25 40 Z"
            fill={fill}
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Handle */}
          <path
            d="M38 40 C38 22 62 22 62 40"
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Lock/clasp */}
          <rect x="46" y="48" width="8" height="10" rx="1.5" fill="#f59e0b" stroke="#1e293b" strokeWidth="2" />
          {/* Diagonal stitching */}
          <line x1="25" y1="40" x2="80" y2="80" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
          <line x1="75" y1="40" x2="20" y2="80" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
        </svg>
      );
  }
};
