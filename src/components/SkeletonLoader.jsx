import React from 'react';
import './SkeletonLoader.css';

export default function SkeletonLoader({ count = 1 }) {
  return (
    <div style={{ padding: '12px 16px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-row" style={{ marginBottom: i < count - 1 ? 12 : 0 }}>
          <div className="skeleton-avatar skeleton-pulse" />
          <div style={{ flex: 1 }}>
            <div className="skeleton-line skeleton-pulse" style={{ width: '40%', marginBottom: 6 }} />
            <div className="skeleton-line skeleton-pulse" style={{ width: '80%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
