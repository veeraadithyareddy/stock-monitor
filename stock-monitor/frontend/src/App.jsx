import React, { useState, useEffect } from 'react';
import Header        from './components/Header.jsx';
import SummaryBar    from './components/SummaryBar.jsx';
import PriceChart    from './components/PriceChart.jsx';
import StockTable    from './components/StockTable.jsx';
import AddStockModal from './components/AddStockModal.jsx';
import { useStockWebSocket } from './hooks/useStockWebSocket.js';
import styles from './App.module.css';

export default function App() {
  const { stocks, summary, connected, error, addStock, removeStock } = useStockWebSocket();
  const [modalOpen, setModalOpen] = useState(false);
  const [clock, setClock]         = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={styles.app}>
      <Header connected={connected} error={error} clock={clock} />
      <main className={styles.main}>
        <SummaryBar summary={summary} stockCount={stocks.length} />
        <PriceChart stocks={stocks} />
        <StockTable
          stocks={stocks}
          onAdd={() => setModalOpen(true)}
          onRemove={removeStock}
        />
      </main>
      <AddStockModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={addStock}
      />
    </div>
  );
}
