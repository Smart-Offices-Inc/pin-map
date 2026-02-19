'use client'

import { Layers } from 'lucide-react'
import { useState } from 'react'
import { BASEMAP_STYLES } from '@/lib/types'

interface BasemapSwitcherProps {
  activeId: string
  onChange: (url: string, id: string) => void
}

export function BasemapSwitcher({ activeId, onChange }: BasemapSwitcherProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 bg-slate-900/95 backdrop-blur text-slate-300 hover:text-white border border-slate-700 hover:border-slate-600 rounded-xl text-sm font-medium transition-all shadow-lg"
        aria-label="Switch basemap"
      >
        <Layers className="w-4 h-4" />
        <span className="hidden sm:inline">
          {BASEMAP_STYLES.find((s) => s.id === activeId)?.label ?? 'Map Style'}
        </span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute bottom-full mb-2 right-0 bg-slate-900 border border-slate-700 rounded-xl shadow-xl overflow-hidden z-20 min-w-[140px] animate-fade-in">
            {BASEMAP_STYLES.map((style) => (
              <button
                key={style.id}
                onClick={() => {
                  onChange(style.url, style.id)
                  setOpen(false)
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                  activeId === style.id
                    ? 'text-cyan-400 bg-cyan-500/10'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {style.label}
                {activeId === style.id && (
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
