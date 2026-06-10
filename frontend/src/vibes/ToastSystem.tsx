import React, { ReactNode, useEffect, useState } from "react";

import { COLORS } from "../constants/colors"; // adjust path

/* -----------------------------
   Types
------------------------------*/

type ToastType = "success" | "error" | "warning" | "info";

interface ToastOptions {
  title: string;
  message: string;
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: string;
  type: ToastType;
}

/* -----------------------------
   Singleton Handler
------------------------------*/

type ToastHandler = (type: ToastType, options: ToastOptions) => void;

let handler: ToastHandler | null = null;

export const appToaster = {
  success: (options: ToastOptions) => handler?.("success", options),

  error: (options: ToastOptions) => handler?.("error", options),

  warning: (options: ToastOptions) => handler?.("warning", options),

  info: (options: ToastOptions) => handler?.("info", options),
};

/* -----------------------------
   Color mapping (USING VIBES COLORS)
------------------------------*/

const toastColors = {
  success: COLORS.success, // green.gr05
  error: COLORS.danger, // red.re05
  warning: COLORS.warning, // yellow.ye05
  info: COLORS.info, // blueGreen.bg05
} as const;

/* -----------------------------
   Styles
------------------------------*/

const styles: {
  container: React.CSSProperties;
  toast: React.CSSProperties;
  header: React.CSSProperties;
  title: React.CSSProperties;
  message: React.CSSProperties;
  closeBtn: React.CSSProperties;
} = {
  container: {
    position: "fixed",
    top: 20,
    right: 20,
    display: "flex",
    flexDirection: "column",
    gap: 12,
    zIndex: 9999,
  },

  toast: {
    background: COLORS.background.main,
    minWidth: 320,
    padding: 12,
    borderRadius: 10,
    boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
    borderLeft: "5px solid transparent",
    fontFamily: "sans-serif",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontWeight: 600,
    fontSize: 14,
    color: COLORS.text.primary,
  },

  message: {
    marginTop: 6,
    fontSize: 13,
    color: COLORS.text.secondary,
  },

  closeBtn: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: 16,
    color: COLORS.text.secondary,
  },
};

/* -----------------------------
   Toast Card
------------------------------*/

function ToastCard({
  toast,
  onClose,
}: {
  toast: ToastItem;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        ...styles.toast,
        borderLeft: `5px solid ${toastColors[toast.type]}`,
      }}
    >
      <div style={styles.header}>
        <span style={styles.title}>{toast.title}</span>

        <button style={styles.closeBtn} onClick={onClose}>
          ×
        </button>
      </div>

      <div style={styles.message}>{toast.message}</div>
    </div>
  );
}

/* -----------------------------
   Provider
------------------------------*/

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    handler = (type: ToastType, options: ToastOptions) => {
      const id = crypto.randomUUID();

      const toast: ToastItem = {
        id,
        type,
        ...options,
      };

      setToasts((prev) => [...prev, toast]);

      setTimeout(() => {
        removeToast(id);
      }, options.duration ?? 3000);
    };
  }, []);

  return (
    <>
      {children}

      <div style={styles.container}>
        {toasts.map((toast) => (
          <ToastCard
            key={toast.id}
            toast={toast}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </>
  );
}
