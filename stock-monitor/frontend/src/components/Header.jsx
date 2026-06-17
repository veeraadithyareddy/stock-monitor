import React from 'react';
import styles from './Header.module.css';

export default function Header({ connected, error, clock }) {
  const timeStr = clock
    ? clock.toLocaleTimeString('en-US', { hour12: false })
    : '';

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
          <polyline
            points="2,16 7,9 11,13 15,6 20,10"
            stroke="#378ADD" strokeWidth="2.2"
            strokeLinecap="round" strokeLinejoin="round" fill="none"
          />
          <circle cx="20" cy="10" r="2" fill="#1D9E75" />
        </svg>
        <span className={styles.title}>StockMonitor</span>
        <span className={styles.version}>Java + Spring Boot</span>
      </div>

      <div className={styles.right}>
        {error ? (
          <span className={styles.errorBadge} title={error}>⚠ Backend offline</span>
        ) : (
          <span className={`${styles.badge} ${connected ? styles.live : styles.connecting}`}>
            <span className={styles.dot} />
            {connected ? 'Live' : 'Connecting…'}
          </span>
        )}
        <span className={styles.time}>{timeStr}</span>
      </div>
    </header>
  );
}
