import React from 'react';
import { Link } from 'react-router-dom';
import '../B2Page.css';

function GymnastikPage() {
  return (
    <div className="b2-page">
      <h1 className="b2-title">🤸 Gymnastik</h1>
      <div className="b2-sections">
        <Link to="/tools/gymnastik/hals" className="b2-card b2-card--ready">
          <span className="b2-card__icon">🧘</span>
          <span className="b2-card__label" lang="uk">Гімнастика для шиї - 20 хв</span>
          <span className="b2-card__pig">🐷</span>
        </Link>
      </div>
    </div>
  );
}

export default GymnastikPage;
