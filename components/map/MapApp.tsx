'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Navbar } from '@/components/layout/Navbar'
import { FileUpload } from '@/components/upload/FileUpload'
import type { LocationPin, AppUser } from '@/lib/types'

const MapView = dynamic(() => import('./MapView').then((m) => m.MapView), {
  ssr: false,
  loading: () => (
    <div className="flex-1 bg-slate-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Loading map...</p>
      </div>
    </div>
  ),
})

interface MapAppProps {
  user: AppUser
}

export function MapApp({ user }: MapAppProps) {
  const [pins, setPins] = useState<LocationPin[]>([])
  const [showMap, setShowMap] = useState(false)

  const handleDataLoaded = (data: LocationPin[]) => {
    setPins(data)
    setShowMap(true)
  }

  const handleUploadNew = () => {
    setShowMap(false)
    setPins([])
  }

  return (
    <div className="flex flex-col h-screen bg-slate-950">
      <Navbar user={user} onUploadNew={handleUploadNew} pinCount={showMap ? pins.length : 0} />
      {showMap ? (
        <MapView pins={pins} />
      ) : (
        <FileUpload onDataLoaded={handleDataLoaded} />
      )}
    </div>
  )
}
