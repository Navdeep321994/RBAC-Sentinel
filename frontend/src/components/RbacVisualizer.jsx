import React, { useState, useEffect, useRef } from 'react';
import { Terminal, ShieldX, Key, Eye, EyeOff, Trash2 } from 'lucide-react';
import { registerApiLogListener } from '../services/api';

export default function RbacVisualizer({ token, user }) {
  const [logs, setLogs] = useState([]);
  const [showToken, setShowToken] = useState(false);
  const [decodedToken, setDecodedToken] = useState(null);
  const consoleEndRef = useRef(null);

  useEffect(() => {
    // Decode token payload
    if (token) {
      try {
        const payloadBase64 = token.split('.')[1];
        const payloadJson = atob(payloadBase64);
        setDecodedToken(JSON.parse(payloadJson));
      } catch (e) {
        setDecodedToken(null);
      }
    } else {
      setDecodedToken(null);
    }
  }, [token]);

  useEffect(() => {
    // Register to the API log broadcaster
    const unsubscribe = registerApiLogListener((newLog) => {
      setLogs((prev) => [...prev.slice(-19), newLog]); // Keep last 20 logs
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Scroll to bottom of terminal
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const clearLogs = () => setLogs([]);

  return (
    <div className="rbac-visualizer glass-panel fade-in" style={{ animationDelay: '0.2s' }}>
      <div className="visualizer-header">
        <div className="header-title">
          <Terminal size={20} className="terminal-icon" />
          <h3>Live Security Auditing & RBAC Visualizer</h3>
        </div>
        <div className="header-actions">
          {logs.length > 0 && (
            <button className="clear-btn" onClick={clearLogs} title="Clear Terminal Logs">
              <Trash2 size={14} /> Clear Logs
            </button>
          )}
        </div>
      </div>

      <div className="visualizer-grid">
        {/* Left Side: Decoded Token Insight */}
        <div className="token-insight">
          <h4 className="insight-title">
            <Key size={16} /> Decoded JWT Token Profile
          </h4>
          <div className="token-box">
            <div className="token-field raw-token">
              <div className="field-header">
                <span>Bearer Authentication Token</span>
                <button 
                  className="toggle-visibility-btn" 
                  onClick={() => setShowToken(!showToken)}
                >
                  {showToken ? <EyeOff size={14} /> : <Eye size={14} />} {showToken ? 'Hide' : 'Reveal'}
                </button>
              </div>
              <code className="token-text">
                {token 
                  ? showToken 
                    ? token 
                    : `${token.substring(0, 15)}...[HIDDEN SECURE SIGNATURE]...${token.substring(token.length - 15)}`
                  : 'No active JWT token session.'}
              </code>
            </div>

            <div className="token-field decoded-payload">
              <span className="field-label">Decoded Payload JSON</span>
              <pre className="json-box">
                {decodedToken 
                  ? JSON.stringify(decodedToken, null, 2) 
                  : '// No active session decoded.'}
              </pre>
            </div>
          </div>
        </div>

        {/* Right Side: Rolling API Logs Terminal */}
        <div className="api-terminal">
          <h4 className="insight-title">
            <ShieldX size={16} /> HTTP Gatekeeper Access Logs
          </h4>
          <div className="terminal-screen">
            {logs.length === 0 ? (
              <div className="terminal-empty">
                <code>rbac-auditor:~$ Listening for API traffic... Try creating, editing, or deleting projects to see middleware in action.</code>
              </div>
            ) : (
              <div className="terminal-lines">
                {logs.map((log) => (
                  <div key={log.id} className={`terminal-line ${log.type}`}>
                    <span className="log-time">[{log.timestamp}]</span>
                    <span className="log-method">{log.method}</span>
                    <span className="log-url">{log.url}</span>
                    <span className={`log-status status-${log.status}`}>{log.status}</span>
                    
                    {log.status === 403 && log.resBody && (
                      <div className="forbidden-details">
                        <span className="error-tag">RBAC ERROR:</span>
                        <code className="error-msg">{log.resBody.message}</code>
                      </div>
                    )}
                  </div>
                ))}
                <div ref={consoleEndRef} />
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .rbac-visualizer {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .visualizer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
        }

        .header-title {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .terminal-icon {
          color: var(--color-success);
        }

        .clear-btn {
          background: transparent;
          border: 1px solid var(--border-color);
          color: var(--text-muted);
          padding: 6px 12px;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all var(--transition-fast);
        }

        .clear-btn:hover {
          border-color: rgba(239, 68, 68, 0.4);
          color: #f87171;
          background: rgba(239, 68, 68, 0.05);
        }

        .visualizer-grid {
          display: grid;
          grid-template-columns: 2fr 3fr;
          gap: 24px;
        }

        @media (max-width: 900px) {
          .visualizer-grid {
            grid-template-columns: 1fr;
          }
        }

        .insight-title {
          display: flex;
          align-items: center;
          gap: 8px;
          color: white;
          font-size: 0.95rem;
          margin-bottom: 12px;
        }

        .token-box {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .token-field {
          background: rgba(0, 0, 0, 0.25);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 14px;
        }

        .field-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-bottom: 8px;
          flex-wrap: wrap;
        }

        .toggle-visibility-btn {
          background: transparent;
          border: none;
          color: var(--color-primary);
          cursor: pointer;
          font-family: var(--font-sans);
          font-size: 0.8rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .toggle-visibility-btn:hover {
          color: var(--color-secondary);
        }

        .token-text {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: #a855f7;
          word-break: break-all;
          display: block;
          line-height: 1.4;
        }

        .field-label {
          display: block;
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-bottom: 8px;
        }

        .json-box {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: #10b981;
          overflow-x: auto;
          white-space: pre-wrap;
          line-height: 1.4;
          max-height: 180px;
        }

        .api-terminal {
          display: flex;
          flex-direction: column;
        }

        .terminal-screen {
          background: #050608;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-family: var(--font-mono);
          font-size: 0.8rem;
          padding: 16px;
          height: 330px;
          overflow-y: auto;
          box-shadow: inset 0 2px 10px rgba(0,0,0,0.8);
        }

        .terminal-empty {
          color: var(--text-muted);
          line-height: 1.5;
        }

        .terminal-lines {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .terminal-line {
          border-bottom: 1px solid rgba(255,255,255,0.02);
          padding-bottom: 8px;
          line-height: 1.4;
        }

        .log-time {
          color: #6b7280;
          margin-right: 8px;
        }

        .log-method {
          font-weight: bold;
          margin-right: 8px;
        }

        .terminal-line.success .log-method { color: #10b981; }
        .terminal-line.warning .log-method { color: #f59e0b; }
        .terminal-line.error .log-method { color: #ef4444; }

        .log-url {
          color: var(--text-main);
          margin-right: 12px;
          word-break: break-all;
        }

        .log-status {
          font-weight: bold;
          padding: 1px 6px;
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
        }

        .status-200, .status-201 { background: rgba(16, 185, 129, 0.15); color: #34d399; }
        .status-401, .status-403 { background: rgba(239, 68, 68, 0.15); color: #f87171; }
        .status-404 { background: rgba(245, 158, 11, 0.15); color: #fbbf24; }

        .forbidden-details {
          background: rgba(239, 68, 68, 0.05);
          border-left: 2px solid #ef4444;
          padding: 6px 10px;
          margin-top: 6px;
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .error-tag {
          color: #ef4444;
          font-weight: bold;
          font-size: 0.75rem;
        }

        .error-msg {
          color: #fca5a5;
          font-size: 0.75rem;
        }
      `}</style>
    </div>
  );
}
