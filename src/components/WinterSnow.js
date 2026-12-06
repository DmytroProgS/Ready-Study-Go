import React from 'react';
import '../pages/WinterHome.css';

// Stagger the flakes across the sky from the first frame.
const snowflakes = Array.from({ length: 48 }, (_, index) => {
  const size = 10 + (index * 7) % 21;
  const seconds = 21 - size / 2;
  return (
    <span key={index} className="winter-flake" style={{
      left: ((index * 37) % 101) + '%',
      fontSize: size,
      animationDuration: seconds + 's',
      animationDelay: -(seconds * ((index * 61) % 101) / 101) + 's',
    }}>{['❄', '❅', '❆'][index % 3]}</span>
  );
});

export function winterEnabled() {
  const today = new Date();
  const previewWinter = new URLSearchParams(window.location.search).get('theme') === 'winter';
  return previewWinter || (today >= new Date(2026, 11, 1) && today < new Date(2027, 0, 15));
}

export default function WinterSnow() {
  if (!winterEnabled()) return null;
  return <div className="winter-sky" aria-hidden="true">{snowflakes}</div>;
}
