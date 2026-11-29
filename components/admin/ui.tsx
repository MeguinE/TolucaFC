"use client";

import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";
import { AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- Clases compartidas ---------- */
export const btn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/20 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-rojo px-4 text-sm font-semibold text-white transition-colors hover:bg-rojo-hover disabled:cursor-not-allowed disabled:opacity-50";
export const btnIcon =
  "grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/15 text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50";
export const btnIconDanger =
  "grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/15 text-white/85 transition-colors hover:border-rojo-claro/60 hover:bg-rojo/20 hover:text-rojo-claro disabled:cursor-not-allowed disabled:opacity-50";
export const surface =
  "rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_20px_50px_rgba(0,0,0,0.25)] backdrop-blur-sm";
export const fieldClass =
  "h-11 w-full rounded-lg border border-white/20 bg-ink px-3 text-sm text-white placeholder:text-white/60 " +
  "focus-visible:border-rojo-claro focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-rojo-claro";

/* ---------- Barra de herramientas de cada pestaña ---------- */
export function Toolbar({
  description,
  children,
}: {
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-prose text-sm text-white/75">{description}</p>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}

/* ---------- Aviso de error ---------- */
export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-xl border border-rojo-claro/50 bg-rojo/15 p-4 text-sm"
    >
      <span className="flex items-start gap-2">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-rojo-claro" aria-hidden />
        <span className="break-words">{message}</span>
      </span>
      {onRetry ? (
        <button onClick={onRetry} className={cn(btn, "h-9 shrink-0")}>
          Reintentar
        </button>
      ) : null}
    </div>
  );
}

/* ---------- Estado vacío ---------- */
export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className={cn(surface, "flex flex-col items-center px-6 py-14 text-center")}>
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-rojo/20 text-rojo-claro">
        {icon}
      </span>
      <h3 className="mt-4 font-display text-2xl font-bold uppercase">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-white/75">{text}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/* ---------- Esqueleto de carga ---------- */
export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className={cn(surface, "divide-y divide-white/10")} aria-busy="true" role="status">
      <span className="sr-only">Cargando…</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 p-5">
          <div className="h-10 w-10 rounded-lg bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-white/10" />
            <div className="h-3 w-1/2 rounded bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Campo con etiqueta real ---------- */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (props: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  }) => ReactNode;
}) {
  const id = useId();
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-white">
        {label}
      </label>
      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })}
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-rojo-claro">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-white/70">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Diálogo accesible ---------- */
export function Modal({
  title,
  onClose,
  children,
  footer,
  size = "md",
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md";
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      );
    // El foco entra al primer campo (no al botón de cerrar)
    const first =
      panel?.querySelector<HTMLElement>("input, select, textarea") ??
      focusables()[0];
    first?.focus();
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const a = items[0];
      const z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/75" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "pop-in relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-white/15 bg-ink-2 shadow-[0_30px_80px_rgba(0,0,0,0.6)] sm:rounded-2xl",
          size === "sm" ? "sm:max-w-md" : "sm:max-w-xl"
        )}
      >
        <div className="h-1 w-full shrink-0 bg-rojo" aria-hidden />
        <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-4">
          <h2 id={titleId} className="font-display text-3xl font-bold uppercase leading-none">
            {title}
          </h2>
          <button onClick={onClose} aria-label="Cerrar" className={cn(btnIcon, "-mr-2 -mt-1 border-transparent")}>
            <X size={18} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
        <div className="space-y-4 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? (
          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-white/10 bg-black/20 px-5 py-4 sm:flex-row sm:justify-end">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- Confirmación de borrado ---------- */
export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Eliminar",
  busy,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal
      title={title}
      size="sm"
      onClose={onCancel}
      footer={
        <>
          <button onClick={onCancel} className={btn}>
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-rojo px-4 text-sm font-semibold text-white transition-colors hover:bg-rojo-hover disabled:opacity-60"
          >
            {busy ? "Eliminando…" : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-white/85">{message}</p>
    </Modal>
  );
}
