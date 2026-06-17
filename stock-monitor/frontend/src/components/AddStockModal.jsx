import React, { useState, useEffect, useRef } from 'react';
import styles from './AddStockModal.module.css';

export default function AddStockModal({ open, onClose, onAdd }) {
  const [ticker, setTicker] = useState('');
  const [name,   setName]   = useState('');
  const [sector, setSector] = useState('Technology');
  const [price,  setPrice]  = useState('');
  const [error,  setError]  = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTicker(''); setName(''); setPrice(''); setError('');
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!ticker.trim()) { setError('Ticker is required'); return; }
    setLoading(true);
    setError('');
    try {
      await onAdd(ticker.trim().toUpperCase(), name.trim() || ticker.toUpperCase(), sector, parseFloat(price) || 100);
      onClose();
    } catch (e) {
      setError(e.message || 'Failed to add stock');
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter') handleSubmit(); if (e.key === 'Escape') onClose(); };

  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true" aria-label="Add stock">
      <div className={styles.modal} onClick={e => e.stopPropagation()} onKeyDown={handleKey}>
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>Add stock</h3>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className={styles.fields}>
          <label className={styles.label}>
            Ticker symbol *
            <input
              ref={inputRef}
              className={styles.input}
              value={ticker}
              onChange={e => setTicker(e.target.value.toUpperCase())}
              placeholder="e.g. NVDA"
              maxLength={6}
            />
          </label>

          <label className={styles.label}>
            Company name
            <input
              className={styles.input}
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. NVIDIA Corp."
            />
          </label>

          <label className={styles.label}>
            Sector
            <select className={styles.input} value={sector} onChange={e => setSector(e.target.value)}>
              {['Technology','Finance','Healthcare','Retail','Automotive','Semiconductors',
                'Social Media','Streaming','Energy','Other'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>

          <label className={styles.label}>
            Starting price (USD)
            <input
              className={styles.input}
              type="number"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="e.g. 250.00"
              min="0.01"
              step="0.01"
            />
          </label>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button className={styles.addBtn} onClick={handleSubmit} disabled={loading}>
            {loading ? 'Adding…' : 'Add stock'}
          </button>
        </div>
      </div>
    </div>
  );
}
