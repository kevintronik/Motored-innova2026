import React from 'react';

interface ProductIconProps {
  type: string;
  className?: string;
}

export function ProductIcon({ type, className = "w-12 h-12 text-red-600" }: ProductIconProps) {
  switch (type) {
    case 'frenos':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeDasharray="4 2" />
          <circle cx="12" cy="12" r="5" stroke="currentColor" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" strokeLinecap="round" />
          <path d="M17 5l-2.5 2.5" strokeLinecap="round" />
          <path d="M8 8.5L5.5 6" strokeLinecap="round" />
          {/* Caliper representation */}
          <path d="M16 8c2.5 1.5 2.5 4.5 0 6" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
        </svg>
      );
    case 'liquidos':
    case 'aceite':
    case 'spray':
    case 'carbspray':
    case 'bornespray':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      );
    case 'filtro':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <rect x="5" y="4" width="14" height="16" rx="2" stroke="currentColor" />
          <path d="M5 8h14M5 12h14M5 16h14" strokeLinecap="round" />
          <path d="M9 4v16M15 4v16" strokeLinecap="round" strokeDasharray="2 2" />
        </svg>
      );
    case 'suspension':
    case 'bases':
    case 'polvo':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M12 2v3M12 19v3" strokeLinecap="round" />
          <rect x="10" y="5" width="4" height="2" rx="0.5" fill="currentColor" />
          {/* Spring coil coil pattern */}
          <path d="M12 7c3 0 4 1 4 2s-5 2-8 2s4 1 4 2s-5 2-8 2s4 1 4 2s-2 2-2 2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="9" y="17" width="6" height="2" rx="0.5" fill="currentColor" />
        </svg>
      );
    case 'bujias':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M12 3v3M10 6h4M12 6v6M8 12h8M9 12v6h6v-6H9z" />
          <path d="M11 18v3M13 18v3" strokeLinecap="round" />
          {/* Spark representation */}
          <path d="M12 2l-2-2m4 0l-2 2" stroke="currentColor" strokeWidth={1} />
          <rect x="10" y="8" width="4" height="4" rx="1" fill="currentColor" />
        </svg>
      );
    case 'baterias':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <rect x="3" y="6" width="18" height="14" rx="2" stroke="currentColor" />
          {/* Terminals */}
          <rect x="6" y="3" width="3" height="3" fill="currentColor" />
          <rect x="15" y="3" width="3" height="3" fill="currentColor" />
          <path d="M6 10h3M15 10h3M16.5 8.5v3" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
  }
}
