import { createContext, useCallback, useContext, useMemo, useState } from 'react';

// Which overlay is open. Only one modal overlay at a time (menu, search, bag, a11y, quickview, sizechart, fit).
const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [overlay, setOverlay] = useState(null); // { type, payload }
  const open = useCallback((type, payload = null) => setOverlay({ type, payload }), []);
  const close = useCallback(() => setOverlay(null), []);
  const value = useMemo(() => ({ overlay, open, close, isOpen: (t) => overlay?.type === t }), [overlay, open, close]);
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export const useUI = () => useContext(UIContext);
