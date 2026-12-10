import { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((current) => [...current, { id, message, type, leaving: false }]);

    setTimeout(() => {
      setToasts((current) =>
        current.map((t) => (t.id === id ? { ...t, leaving: true } : t)),
      );
    }, 3500);

    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded shadow-lg text-white font-medium min-w-64 
            ${toast.type === "error" ? "bg-red-600" : "bg-green-600"}
            ${
              toast.leaving
                ? "transition opacity-0 translate-x-4"
                : "opacity-100 translate-x-0"
            }
            `}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
