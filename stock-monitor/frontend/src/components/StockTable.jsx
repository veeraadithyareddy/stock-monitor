import React, { useState, useRef, useEffect } from 'react';
import Sparkline from './Sparkline.jsx';
import { fmt } from '../utils/format.js';
import styles from './StockTable.module.css';

export default function StockTable({ stocks = [], onAdd, onRemove }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState(1);
  const prevPrices  = useRef({});
  const flashTimers = useRef({});
  const [flashMap, setFlashMap] = useState({});

  // Flash cells on price change
  useEffect(() => {
    if (!stocks.length) return;
    const newFlash = {};
    stocks.forEach(s => {
      const prev = prevPrices.current[s.ticker];
      if (prev !== undefined && prev !== s.price) {
        newFlash[s.ticker] = s.price > prev ? 'up' : 'dn';
        clearTimeout(flashTimers.current[s.ticker]);
        flashTimers.current[s.ticker] = setTimeout(() => {
          setFlashMap(fm => { const n = { ...fm }; delete n[s.ticker]; return n; });
        }, 500);
      }
      prevPrices.current[s.ticker] = s.price;
    });
    if (Object.keys(newFlash).length) {
      setFlashMap(fm => ({ ...fm, ...newFlash }));
    }
  }, [stocks]);

  const sorted = [...stocks].sort((a, b) => {
    if (!sortKey) return 0;
    const av = (sortKey === 'ticker' || sortKey === 'name') ? a[sortKey] : Number(a[sortKey] ?? 0);
    const bv = (sortKey === 'ticker' || sortKey === 'name') ? b[sortKey] : Number(b[sortKey] ?? 0);
    if (typeof av === 'string') return av.localeCompare(bv) * sortDir;
    return (av - bv) * sortDir;
  });

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d * -1);
    else { setSortKey(key); setSortDir(1); }
  };

  const SortIcon = ({ col }) => (
    <span className={styles.sortIco}>
      {sortKey === col ? (sortDir === 1 ? ' ↑' : ' ↓') : ' ⇅'}
    </span>
  );

  const maxVol = Math.max(...stocks.map(s => s.volume || 0), 1);

  return (
    <div className={styles.wrap}>
      <div className={styles.tableTop}>
        <span className={styles.tableTitle}>Watchlist</span>
        <button className={styles.addBtn} onClick={onAdd}>+ Add stock</button>
      </div>

      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {[
                { key: 'ticker',    label: 'Ticker'  },
                { key: 'name',      label: 'Name'    },
                { key: 'price',     label: 'Price'   },
                { key: 'change',    label: 'Change'  },
                { key: 'changePct', label: '%'       },
                { key: 'volume',    label: 'Volume'  },
              ].map(col => (
                <th key={col.key} onClick={() => handleSort(col.key)}>
                  {col.label}<SortIcon col={col.key} />
                </th>
              ))}
              <th>Trend</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {sorted.map(s => {
              const up      = (s.changePct ?? 0) >= 0;
              const flash   = flashMap[s.ticker];
              const volPct  = Math.round(((s.volume || 0) / maxVol) * 100);
              return (
                <tr key={s.ticker} className={styles.row}>
                  <td>
                    <span className={styles.ticker} style={{ color: s.color || '#378ADD' }}>
                      {s.ticker}
                    </span>
                  </td>
                  <td className={styles.nameCell}>{s.name}</td>
                  <td className={`${styles.priceCell} ${flash === 'up' ? styles.flashUp : flash === 'dn' ? styles.flashDn : ''}`}>
                    ${fmt.price(s.price)}
                  </td>
                  <td>
                    <span className={`${styles.pill} ${up ? styles.pillUp : styles.pillDn}`}>
                      {fmt.change(s.change)}
                    </span>
                  </td>
                  <td className={up ? styles.green : styles.red}>
                    {fmt.pct(s.changePct)}
                  </td>
                  <td>
                    <div className={styles.volLabel}>{fmt.volume(s.volume)}</div>
                    <div className={styles.volBar}>
                      <div className={styles.volFill} style={{ width: `${volPct}%` }} />
                    </div>
                  </td>
                  <td>
                    <Sparkline history={s.history || []} />
                  </td>
                  <td>
                    <button
                      className={styles.removeBtn}
                      onClick={() => onRemove(s.ticker)}
                      title={`Remove ${s.ticker}`}
                    >✕</button>
                  </td>
                </tr>
              );
            })}
            {stocks.length === 0 && (
              <tr>
                <td colSpan={8} className={styles.empty}>
                  {`Waiting for stock data… Make sure the backend is running on port 8080.`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
