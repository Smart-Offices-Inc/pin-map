"use client";

import type { AppUser } from "@/lib/types";
import { ChevronDown, LogOut, MapPin, Trash2, Upload } from "lucide-react";
import { signOut } from "next-auth/react";
import Image from "next/image";
import { useState } from "react";

interface NavbarProps {
  user: AppUser;
  onUploadNew: () => void;
  pinCount: number;
}

export function Navbar({ user, onUploadNew, pinCount }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cacheStatus, setCacheStatus] = useState<
    "idle" | "clearing" | "done" | "error"
  >("idle");

  const handleClearCache = async () => {
    setCacheStatus("clearing");
    try {
      if (typeof window !== "undefined" && window.electronAPI) {
        const res = await window.electronAPI.clearTileCache();
        setCacheStatus(res.ok ? "done" : "error");
      } else {
        const res = await fetch("/api/tiles/purge", { method: "POST" });
        setCacheStatus(res.ok ? "done" : "error");
      }
    } catch {
      setCacheStatus("error");
    }
    setTimeout(() => setCacheStatus("idle"), 2500);
  };

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : (user.email?.[0]?.toUpperCase() ?? "?");

  return (
    <header
      className="h-14 bg-slate-900 border-b border-slate-700/50 flex items-center pr-4 gap-4 z-10 flex-shrink-0"
      style={{
        paddingLeft:
          "max(env(titlebar-area-x, 0px) + env(titlebar-area-width, 0px), 76px)",
      }}
    >
      <div className="flex items-center gap-2.5">
        <div className="flex items-center justify-center w-8 h-8 bg-cyan-500 rounded-lg">
          <MapPin className="w-4 h-4 text-white" strokeWidth={2.5} />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">
          PinMap
        </span>
      </div>

      {pinCount > 0 && (
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
          <span className="w-2 h-2 rounded-full bg-cyan-400" />
          <span className="text-slate-300 text-sm font-medium">
            {pinCount.toLocaleString()} location{pinCount !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={onUploadNew}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-slate-700 hover:border-slate-600"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Upload File</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name ?? "User"}
                width={28}
                height={28}
                className="rounded-full"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-cyan-600 flex items-center justify-center text-xs font-bold text-white">
                {initials}
              </div>
            )}
            <span className="hidden sm:block text-slate-300 text-sm max-w-[120px] truncate">
              {user.name ?? user.email}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-full mt-2 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-xl z-20 overflow-hidden animate-fade-in">
                <div className="px-4 py-3 border-b border-slate-700">
                  <p className="text-white text-sm font-medium truncate">
                    {user.name ?? "User"}
                  </p>
                  <p className="text-slate-400 text-xs truncate">
                    {user.email}
                  </p>
                </div>
                <button
                  onClick={handleClearCache}
                  disabled={cacheStatus === "clearing"}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors text-sm disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  {cacheStatus === "clearing" && "Clearing cache…"}
                  {cacheStatus === "done" && "Cache cleared!"}
                  {cacheStatus === "error" && "Clear failed"}
                  {cacheStatus === "idle" && "Clear tile cache"}
                </button>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
