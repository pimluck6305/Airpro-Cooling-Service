"use client";

import { createContext, useContext, useState, useCallback } from "react";
import Toast from "@/components/Toast";

const ToastContext = createContext();

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = "info", duration = 3000) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type, duration }]);
        return id;
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    const success = useCallback((message, duration = 3000) => {
        return showToast(message, "success", duration);
    }, [showToast]);

    const error = useCallback((message, duration = 3000) => {
        return showToast(message, "error", duration);
    }, [showToast]);

    const info = useCallback((message, duration = 3000) => {
        return showToast(message, "info", duration);
    }, [showToast]);

    return (
        <ToastContext.Provider value={{ showToast, removeToast, success, error, info }}>
            {children}
            <div className="fixed top-0 left-0 right-0 pointer-events-none">
                {toasts.map(toast => (
                    <Toast
                        key={toast.id}
                        message={toast.message}
                        type={toast.type}
                        duration={toast.duration}
                        onClose={() => removeToast(toast.id)}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within ToastProvider");
    }
    return context;
}
