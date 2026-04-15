import { forwardRef } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from "react";

const baseCls =
  "w-full bg-white border border-brand-200 rounded-lg px-3 py-2 text-sm placeholder:text-brand-400 focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 transition";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = "", ...rest }, ref) => (
    <input ref={ref} className={`${baseCls} ${className}`} {...rest} />
  )
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className = "", ...rest }, ref) => (
    <textarea ref={ref} className={`${baseCls} resize-none ${className}`} {...rest} />
  )
);
Textarea.displayName = "Textarea";

export function Select({ className = "", ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${baseCls} ${className}`} {...rest} />;
}

export function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-xs font-medium text-brand-600 mb-1.5">
      {children}
    </label>
  );
}
