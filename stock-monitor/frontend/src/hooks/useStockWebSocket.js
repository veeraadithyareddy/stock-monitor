import { useEffect, useRef, useState, useCallback } from 'react';

const WS_URL = 'http://localhost:8080/ws';
const REST_URL = 'http://localhost:8080/api/stocks';

export function useStockWebSocket() {
  const [stocks, setStocks]       = useState([]);
  const [summary, setSummary]     = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError]         = useState(null);
  const clientRef = useRef(null);

  useEffect(() => {
    let stompClient = null;
    let active = true;

    async function connect() {
      try {
        // Dynamically import to avoid SSR/build issues
        const { Client } = await import('@stomp/stompjs');
        const SockJS = (await import('sockjs-client')).default;

        stompClient = new Client({
          webSocketFactory: () => new SockJS(WS_URL),
          reconnectDelay: 4000,
          onConnect: () => {
            if (!active) return;
            setConnected(true);
            setError(null);

            stompClient.subscribe('/topic/stocks', (msg) => {
              try {
                const data = JSON.parse(msg.body);
                setStocks(Array.isArray(data) ? data : Object.values(data));
              } catch (e) { console.error('stocks parse error', e); }
            });

            stompClient.subscribe('/topic/summary', (msg) => {
              try { setSummary(JSON.parse(msg.body)); }
              catch (e) { console.error('summary parse error', e); }
            });
          },
          onDisconnect: () => { if (active) setConnected(false); },
          onStompError: (frame) => {
            if (!active) return;
            setConnected(false);
            setError('Connection error — is the Spring Boot backend running on port 8080?');
          },
          onWebSocketError: () => {
            if (!active) return;
            setConnected(false);
            setError('Cannot reach backend — start it with: cd backend && mvn spring-boot:run');
          },
        });

        stompClient.activate();
        clientRef.current = stompClient;
      } catch (err) {
        console.error('STOMP init error:', err);
        setError('WebSocket library failed to load: ' + err.message);
      }
    }

    connect();

    return () => {
      active = false;
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
    };
  }, []);

  // Fetch initial snapshot via REST
  useEffect(() => {
    fetch(REST_URL)
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(data => {
        setStocks(prev => prev.length === 0
          ? (Array.isArray(data) ? data : Object.values(data))
          : prev
        );
      })
      .catch(err => {
        console.warn('REST snapshot failed (backend may not be running):', err.message);
      });
  }, []);

  const addStock = useCallback(async (ticker, name, sector, price) => {
    const res = await fetch(`${REST_URL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticker, name, sector, price }),
    });
    if (!res.ok) throw new Error(await res.text());
  }, []);

  const removeStock = useCallback(async (ticker) => {
    await fetch(`${REST_URL}/${ticker}`, { method: 'DELETE' });
  }, []);

  return { stocks, summary, connected, error, addStock, removeStock };
}
