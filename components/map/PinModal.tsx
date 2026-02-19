'use client'

import { X, MapPin, Building2, User, Navigation, Copy, CheckCheck } from 'lucide-react'
import { useState } from 'react'
import type { LocationPin } from '@/lib/types'

interface PinModalProps {
  pin: LocationPin
  onClose: () => void
}

export function PinModal({ pin, onClose }: PinModalProps) {
  const [copied, setCopied] = useState(false)

  const coords = `${pin.lat.toFixed(6)}, ${pin.lng.toFixed(6)}`

  const copyCoords = async () => {
    await navigator.clipboard.writeText(coords)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const openInMaps = () => {
    const query = pin.address
      ? encodeURIComponent(pin.address)
      : `${pin.lat},${pin.lng}`
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank')
  }

  return (
    <div className="absolute inset-y-0 right-0 w-full sm:w-96 bg-slate-900 border-l border-slate-700/50 flex flex-col animate-slide-in-right z-20 shadow-2xl">
      <div className="flex items-start justify-between p-5 border-b border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-10 h-10 bg-cyan-500/20 rounded-xl flex-shrink-0">
            <MapPin className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="min-w-0">
            <h2 className="text-white font-semibold text-base leading-tight truncate">
              {pin.businessName || pin.name || 'Location'}
            </h2>
            {pin.businessName && pin.name && (
              <p className="text-slate-400 text-sm truncate">{pin.name}</p>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="flex-shrink-0 ml-2 p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {pin.businessName && (
          <InfoRow
            icon={<Building2 className="w-4 h-4 text-slate-400" />}
            label="Business"
            value={pin.businessName}
          />
        )}

        {pin.name && (
          <InfoRow
            icon={<User className="w-4 h-4 text-slate-400" />}
            label="Contact"
            value={pin.name}
          />
        )}

        {pin.address && (
          <InfoRow
            icon={<MapPin className="w-4 h-4 text-slate-400" />}
            label="Address"
            value={pin.address}
          />
        )}

        <div className="p-4 bg-slate-800 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-slate-400" />
              <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                Coordinates
              </span>
            </div>
            <button
              onClick={copyCoords}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors"
            >
              {copied ? (
                <>
                  <CheckCheck className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-green-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="p-2.5 bg-slate-900 rounded-lg">
              <p className="text-slate-500 text-xs mb-0.5">Latitude</p>
              <p className="text-slate-200 text-sm font-mono">{pin.lat.toFixed(6)}</p>
            </div>
            <div className="p-2.5 bg-slate-900 rounded-lg">
              <p className="text-slate-500 text-xs mb-0.5">Longitude</p>
              <p className="text-slate-200 text-sm font-mono">{pin.lng.toFixed(6)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 border-t border-slate-800">
        <button
          onClick={openInMaps}
          className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Navigation className="w-4 h-4" />
          Open in Google Maps
        </button>
      </div>
    </div>
  )
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex-shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-0.5">
          {label}
        </p>
        <p className="text-slate-200 text-sm leading-relaxed">{value}</p>
      </div>
    </div>
  )
}
