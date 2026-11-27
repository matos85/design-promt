import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

interface ToastContextValue {
  flash: (message: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)

  const flash = useCallback((msg: string) => {
    setMessage(msg)
    window.setTimeout(() => setMessage((cur) => (cur === msg ? null : cur)), 2200)
  }, [])

  const value = useMemo(() => ({ flash }), [flash])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast outside provider')
  return ctx
}
