import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Avatar from "./ui/Avatar";

export default function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="bg-white border-b border-brand-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-brand-900 font-semibold">
          <span className="h-7 w-7 rounded-md bg-brand-900 text-white flex items-center justify-center text-sm font-bold">T</span>
          <span>TicketFlow</span>
        </Link>

        {user && (
          <div className="relative" ref={ref}>
            <button
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-2.5 rounded-full hover:bg-brand-100 pr-3 pl-1 py-1 transition-colors"
            >
              <Avatar name={user.displayName} email={user.email} size={28} />
              <span className="text-sm font-medium text-brand-800 hidden sm:inline">
                {user.displayName || user.email?.split("@")[0]}
              </span>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-brand-400">
                <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            {open && (
              <div className="absolute right-0 mt-2 w-60 bg-white border border-brand-200 rounded-lg shadow-float py-1 overflow-hidden">
                <div className="px-3 py-3 border-b border-brand-100">
                  <div className="text-sm font-medium text-brand-900 truncate">{user.displayName || "Usuario"}</div>
                  <div className="text-xs text-brand-500 truncate">{user.email}</div>
                </div>
                <button
                  onClick={() => logout()}
                  className="w-full text-left px-3 py-2 text-sm text-brand-700 hover:bg-brand-50"
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
