import { useState, useEffect } from 'react'
import { cityStorage } from '../../utils/storage'

export interface CityInfo {
  name: string
  searchCity: string
  coords: [number, number]
  delta: number
}

interface Props {
  theme: 'dark' | 'light'
  onCitySelected: (info: CityInfo) => void
}

const MAJOR_CITIES: CityInfo[] = [
  { name: 'Москва и область', searchCity: 'Москва', coords: [55.7558, 37.6176], delta: 2.5 },
  { name: 'Санкт-Петербург',  searchCity: 'Санкт-Петербург', coords: [59.9311, 30.3609], delta: 1.8 },
  { name: 'Новосибирск',      searchCity: 'Новосибирск',      coords: [55.0084, 82.9357], delta: 1.8 },
  { name: 'Екатеринбург',     searchCity: 'Екатеринбург',     coords: [56.8389, 60.6057], delta: 1.8 },
  { name: 'Казань',           searchCity: 'Казань',           coords: [55.1894, 48.9027], delta: 1.8 },
  { name: 'Уфа',              searchCity: 'Уфа',              coords: [54.7355, 55.9988], delta: 1.8 },
  { name: 'Краснодар',        searchCity: 'Краснодар',        coords: [45.0355, 38.9759], delta: 1.8 },
  { name: 'Пермь',            searchCity: 'Пермь',            coords: [58.0193, 56.2389], delta: 1.8 },
]

export default function CityFilter({ theme, onCitySelected }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedName, setSelectedName] = useState<string>(() => cityStorage.get())

  useEffect(() => {
    if (selectedName) {
      const city = MAJOR_CITIES.find(c => c.name === selectedName || c.searchCity === selectedName)
      if (city) onCitySelected(city)
    }
  }, [selectedName])

  const handleSelect = (city: CityInfo) => {
    setSelectedName(city.name)
    cityStorage.set(city.name)
    onCitySelected(city)
    setIsOpen(false)
  }

  const displayCity = selectedName || 'Выберите город'

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%', padding: '10px 14px',
          background: 'var(--surface)', border: '1.5px solid var(--border)',
          borderRadius: 10, color: 'var(--txt)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 8,
          fontSize: 13, fontWeight: 500,
          transition: 'border-color .15s',
          fontFamily: 'inherit',
        }}
      >
        <span style={{ fontSize: 15 }}>📍</span>
        <span style={{ flex: 1, textAlign: 'left', color: selectedName ? 'var(--txt)' : 'var(--muted)' }}>
          {displayCity}
        </span>
        <span style={{
          display: 'inline-block',
          transform: isOpen ? 'rotate(180deg)' : 'none',
          transition: 'transform .2s',
          color: 'var(--muted)', fontSize: 11,
        }}>▼</span>
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
          background: 'var(--panel)', border: '1.5px solid var(--border)',
          borderRadius: 12, zIndex: 1000,
          boxShadow: '0 8px 32px rgba(0,0,0,.12)',
          maxHeight: 250, overflowY: 'auto',
        }}>
          {MAJOR_CITIES.map((city, i) => (
            <button
              key={city.name}
              onClick={() => handleSelect(city)}
              style={{
                width: '100%', padding: '11px 16px',
                background: selectedName === city.name ? 'var(--green-soft, #E8F8EF)' : 'transparent',
                border: 'none',
                borderBottom: i < MAJOR_CITIES.length - 1 ? '1px solid var(--border)' : 'none',
                color: selectedName === city.name ? '#1A9E5C' : 'var(--txt)',
                cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
                textAlign: 'left', transition: 'background .12s',
                fontWeight: selectedName === city.name ? 600 : 400,
              }}
              onMouseEnter={e => { if (selectedName !== city.name) (e.currentTarget as HTMLElement).style.background = 'var(--surface)' }}
              onMouseLeave={e => { if (selectedName !== city.name) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              {selectedName === city.name ? '✓ ' : ''}{city.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
