import React from 'react';
import { fmt } from '../utils/format.js';
import styles from './SummaryBar.module.css';

export default function SummaryBar({ summary, stockCount }) {
  const s = summary || {};
  const avgChange = s.avgChange ?? 0;

  const metrics = [
    {
      label: 'Tracking',
      value: `${stockCount} stocks`,
      sub: `${s.gainers ?? 0} up · ${s.losers ?? 0} down`,
      subClass: '',
    },
    {
      label: 'Avg Change',
      value: fmt.pct(avgChange),
      sub: 'session average',
      subClass: avgChange >= 0 ? styles.green : styles.red,
    },
    {
      label: 'Top Gainer',
      value: s.topGainer ?? '—',
      sub: s.topGainerPct != null ? fmt.pct(s.topGainerPct) : 'waiting…',
      subClass: styles.green,
    },
    {
      label: 'Top Loser',
      value: s.topLoser ?? '—',
      sub: s.topLoserPct != null ? fmt.pct(s.topLoserPct) : 'waiting…',
      subClass: styles.red,
    },
  ];

  return (
    <div className={styles.bar}>
      {metrics.map(m => (
        <div key={m.label} className={styles.card}>
          <span className={styles.label}>{m.label}</span>
          <span className={styles.value}>{m.value}</span>
          <span className={`${styles.sub} ${m.subClass}`}>{m.sub}</span>
        </div>
      ))}
    </div>
  );
}
