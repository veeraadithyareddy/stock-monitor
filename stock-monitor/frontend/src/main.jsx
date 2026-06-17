import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(e) { return { error: e }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{
          padding: '40px', color: '#e8eaf0', background: '#0d0f14',
          minHeight: '100vh', fontFamily: 'monospace'
        }}>
          <h2 style={{ color: '#D85A30', marginBottom: 16 }}>⚠ App crashed</h2>
          <pre style={{
            background: '#13161e', padding: 20, borderRadius: 8,
            color: '#aaa', fontSize: 13, whiteSpace: 'pre-wrap'
          }}>
            {this.state.error?.toString()}
            {'\n\n'}
            {this.state.error?.stack}
          </pre>
          <p style={{ marginTop: 20, color: '#7a7f94', fontSize: 14 }}>
            Open browser DevTools → Console for more details.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
