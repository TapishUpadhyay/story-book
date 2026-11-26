'use client';
import { SessionProvider } from 'next-auth/react';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const ToastCtx = createContext({ success() {}, error() {} });
export const useToast = () => useContext(ToastCtx);

export default function Providers({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((kind, msg) => {
    const id = Math.random().toString(36).slice(2);
    setItems((l) => [...l, { id, kind, msg }]);
    setTimeout(() => setItems((l) => l.filter((i) => i.id !== id)), 5000);
  }, []);
  const api = useMemo(() => ({ success: (m) => push('success', m), error: (m) => push('error', m) }), [push]);

  return (
    <SessionProvider>
      <ToastCtx.Provider value={api}>
        {children}
        <div className="toasts" aria-live="polite">
          {items.map((i) => (
            <div key={i.id} className={`toast ${i.kind}`} role={i.kind === 'error' ? 'alert' : 'status'}>
              {i.msg}
            </div>
          ))}
        </div>
      </ToastCtx.Provider>
    </SessionProvider>
  );
}
