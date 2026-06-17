import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import styles from './PriceChart.module.css';

const PERIODS = [
  { label: '30s', pts: 30 },
  { label: '1m',  pts: 60 },
  { label: '2m',  pts: 120 },
];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      {payload.map(p => (
        <div key={p.dataKey} className={styles.tooltipRow}>
          <span className={styles.tooltipDot} style={{ background: p.color }} />
          <span className={styles.tooltipTicker}>{p.dataKey}</span>
          <span className={styles.tooltipPrice}>
            {p.value != null ? `$${Number(p.value).toFixed(2)}` : '—'}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function PriceChart({ stocks }) {
  const [period, setPeriod] = useState(30);
  const [hidden, setHidden] = useState({});

  const safeStocks = Array.isArray(stocks) ? stocks : [];

  const chartData = useMemo(() => {
    if (!safeStocks.length) return [];
    const len = period;
    return Array.from({ length: len }, (_, i) => {
      const row = { idx: i };
      safeStocks.forEach(s => {
        const h = Array.isArray(s.history) ? s.history : [];
        const start = Math.max(0, h.length - len);
        const val = h[start + i];
        row[s.ticker] = val != null ? +val.toFixed(2) : null;
      });
      return row;
    });
  }, [safeStocks, period]);

  const toggleLine = (ticker) =>
    setHidden(prev => ({ ...prev, [ticker]: !prev[ticker] }));

  if (!safeStocks.length) {
    return (
      <div className={styles.wrap}>
        <div className={styles.chartHeader}>
          <span className={styles.chartTitle}>Price History</span>
        </div>
        <div className={styles.empty}>
          Waiting for data from backend…
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.chartHeader}>
        <span className={styles.chartTitle}>Price History</span>
        <div className={styles.periodRow}>
          {PERIODS.map(p => (
            <button
              key={p.pts}
              className={`${styles.periodBtn} ${period === p.pts ? styles.active : ''}`}
              onClick={() => setPeriod(p.pts)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.legend}>
        {safeStocks.map(s => (
          <button
            key={s.ticker}
            className={`${styles.legendItem} ${hidden[s.ticker] ? styles.legendHidden : ''}`}
            onClick={() => toggleLine(s.ticker)}
          >
            <span className={styles.legendDot} style={{ background: s.color || '#378ADD' }} />
            {s.ticker}
          </button>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData} margin={{ top: 6, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
          <XAxis dataKey="idx" tick={false} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 11, fill: '#7a7f94' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => `$${Number(v).toFixed(0)}`}
            width={56}
          />
          <Tooltip content={<CustomTooltip />} />
          {safeStocks.map(s => (
            <Line
              key={s.ticker}
              type="monotone"
              dataKey={s.ticker}
              stroke={s.color || '#378ADD'}
              strokeWidth={1.8}
              dot={false}
              isAnimationActive={false}
              connectNulls
              hide={!!hidden[s.ticker]}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
