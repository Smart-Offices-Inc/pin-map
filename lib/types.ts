export interface LocationPin {
  id: string
  name: string
  businessName: string
  address: string
  lat: number
  lng: number
}

export interface AppUser {
  name?: string | null
  email?: string | null
  image?: string | null
}

export interface BasemapStyle {
  id: string
  label: string
  url: string
}

export const BASEMAP_STYLES: BasemapStyle[] = [
  {
    id: 'liberty',
    label: 'Streets',
    url: 'https://tiles.openfreemap.org/styles/liberty',
  },
  {
    id: 'bright',
    label: 'Bright',
    url: 'https://tiles.openfreemap.org/styles/bright',
  },
  {
    id: 'positron',
    label: 'Light',
    url: 'https://tiles.openfreemap.org/styles/positron',
  },
]
