import { useEffect } from "react";
import type { ReactNode } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function Modal({ open, onClose, title, children, footer }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-brand-900/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-float w-full max-w-md border border-brand-200 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-brand-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-brand-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-brand-400 hover:text-brand-700 h-7 w-7 inline-flex items-center justify-center rounded hover:bg-brand-100"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="px-5 py-3 bg-brand-50 border-t border-brand-100 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}
