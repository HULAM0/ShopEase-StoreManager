"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);

    const remove = useCallback((id) => {
        setToasts((list) => list.filter((t) => t.id !== id));
    }, []);

    const show = useCallback(
        (message, type) => {
            const id = ++idRef.current;
            setToasts((list) => [...list, { id, message, type }]);
            setTimeout(() => remove(id), 3500);
        },
        [remove]
    );

    const api = useMemo(
        () => ({
            success: (m) => show(m, "success"),
            error: (m) => show(m, "error"),
        }),
        [show]
    );

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="toast-stack" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast toast-${t.type}`} role="status">
                        <span className="toast-icon">{t.type === "success" ? "✓" : "!"}</span>
                        <span>{t.message}</span>
                        <button onClick={() => remove(t.id)} aria-label="Dismiss">
                            ×
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    return useContext(ToastContext);
}
