import React from 'react';

export default function BrandMark({ compact = false, markOnly = false }) {
  return <span className={'jnana-brand' + (compact ? ' jnana-brand-compact' : '')}>
    <img src="/jnana-pragathi-mark.svg" alt={markOnly ? 'Jnana Pragathi' : ''} className="jnana-mark" />
    {!markOnly && <span className="jnana-wordmark">Jnana Pragathi</span>}
  </span>;
}
