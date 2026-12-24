/* Pitchline mark: a floodlit pitch in perspective with a ball in flight. */
export function PitchMark({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 20.5 7.6 8.5h8.8l4.1 12Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M5.55 14.5h12.9" stroke="currentColor" strokeWidth="1.5" />
      <ellipse cx="12" cy="14.5" rx="2.6" ry="1.35" stroke="currentColor" strokeWidth="1.4" />
      <path d="M9.6 20.5 10.2 18h3.6l.6 2.5" stroke="currentColor" strokeWidth="1.3" opacity="0.8" />
      <path d="M3 6.2h4.2M4.6 3.9h4.1" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
      <circle cx="18.2" cy="4.4" r="2.3" fill="currentColor" />
    </svg>
  );
}

export function SportIcon({ category, size = 16 }) {
  switch (category) {
    case 'Cricket':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 21V5" />
          <path d="M12 21V5" />
          <path d="M17 21V5" />
          <path d="M6 5h12" />
          <circle cx="18.5" cy="16.5" r="2.5" />
        </svg>
      );
    case 'Football':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <polygon points="12 7.5 15.8 10.3 14.3 14.8 9.7 14.8 8.2 10.3" />
          <line x1="12" y1="3" x2="12" y2="7.5" />
          <line x1="20.5" y1="9.2" x2="15.8" y2="10.3" />
          <line x1="3.5" y1="9.2" x2="8.2" y2="10.3" />
        </svg>
      );
    case 'Basketball':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="12" y1="3" x2="12" y2="21" />
          <path d="M5.6 5.6c2.6 2.6 2.6 10.2 0 12.8" />
          <path d="M18.4 5.6c-2.6 2.6-2.6 10.2 0 12.8" />
        </svg>
      );
    case 'Tennis':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M4.2 7.5c4.2 1.2 4.2 7.8 0 9" />
          <path d="M19.8 7.5c-4.2 1.2-4.2 7.8 0 9" />
        </svg>
      );
    case 'Badminton':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3Z" />
          <path d="M9 16 5.5 6.5 10 9l2-4 2 4 4.5-2.5L15 16" />
        </svg>
      );
    default:
      return <PitchMark size={size} />;
  }
}
