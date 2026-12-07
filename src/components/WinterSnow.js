import React from 'react';
import '../pages/WinterHome.css';

export function winterEnabled() {
  const today = new Date();
  const previewWinter = new URLSearchParams(window.location.search).get('theme') === 'winter';
  return previewWinter || (today >= new Date(2026, 11, 1) && today < new Date(2027, 0, 15));
}

export default function WinterSnow() {
  if (!winterEnabled()) return null;
  return <div className="winter-sky" aria-hidden="true" />;
}
