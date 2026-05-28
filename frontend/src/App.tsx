import { useState, useEffect, useRef } from 'react'
import MapView from './components/map/MapView'
import Sidebar from './components/layout/Sidebar'
import AuthPage from './pages/AuthPage'
import { useAuthStore } from './store/useAuthStore'
import type { ProfileType, RouteResult } from './types'
import type { CityInfo } from './components/map/CityFilter'
import './App.css'

export type { ProfileType, RouteResult }

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.innerWidth <= 768)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const handler = (e: MediaQueryListEvent) => setMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return mobile
}

function App() {
  const { user, logout } = useAuthStore()

  const [profile, setProfile] = useState<ProfileType>(
    (user?.profile_type as ProfileType) ?? 'wheelchair'
  )
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    (localStorage.getItem('dg_theme_v2') as 'dark' | 'light') || 'light'
  )
  const [route, setRoute]             = useState<RouteResult | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sheetFull, setSheetFull]     = useState(false)
  const [selectedCityInfo, setSelectedCityInfo] = useState<CityInfo | null>(null)
  const isMobile = useIsMobile()

  // Волонтёрский режим — ожидание клика на карту
  const [volunteerMode, setVolunteerMode] = useState(false)
  const [pendingVolunteerCoords, setPendingVolunteerCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [volunteerMarksKey, setVolunteerMarksKey] = useState(0)

  const dragStartY    = useRef<number | null>(null)
  const dragStartFull = useRef(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('dg_theme_v2', theme)
  }, [theme])

  useEffect(() => {
    if (!isMobile) setSidebarOpen(true)
  }, [isMobile])

  const handleRouteBuilt = (r: RouteResult) => {
    setRoute(r)
    if (isMobile) setSheetFull(false)
  }

  const onSheetHandleTouchStart = (e: React.TouchEvent) => {
    dragStartY.current = e.touches[0].clientY
    dragStartFull.current = sheetFull
  }
  const onSheetHandleTouchEnd = (e: React.TouchEvent) => {
    if (dragStartY.current === null) return
    const dy = dragStartY.current - e.changedTouches[0].clientY
    if (Math.abs(dy) > 30) setSheetFull(dy > 0)
    dragStartY.current = null
  }

  const sidebarClass = [
    'sidebar',
    !isMobile && sidebarOpen ? 'open' : '',
    isMobile && sheetFull ? 'sheet-full' : '',
  ].filter(Boolean).join(' ')

  if (!user) return <AuthPage theme={theme} setTheme={setTheme} />

  return (
    <div className={`app ${theme}`}>

      {!isMobile && (
        <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Меню">
          ☰
        </button>
      )}

      <Sidebar
        open={sidebarOpen}
        sheetFull={sheetFull}
        onSheetToggle={() => setSheetFull(f => !f)}
        onSheetHandleTouchStart={onSheetHandleTouchStart}
        onSheetHandleTouchEnd={onSheetHandleTouchEnd}
        sidebarClass={sidebarClass}
        isMobile={isMobile}
        profile={profile}
        onProfileChange={setProfile}
        onRouteBuilt={handleRouteBuilt}
        theme={theme}
        onThemeToggle={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
        volunteerMode={volunteerMode}
        onVolunteerModeChange={(v) => {
          setVolunteerMode(v)
          if (!v) {
            setPendingVolunteerCoords(null)
            if (isMobile) setSheetFull(false) // закрываем шторку при отмене
          }
        }}
        pendingVolunteerCoords={pendingVolunteerCoords}
        onVolunteerMarkCreated={() => {
          setVolunteerMode(false)
          setPendingVolunteerCoords(null)
          setSheetFull(false) // закрываем шторку после сохранения метки
          setVolunteerMarksKey(k => k + 1) // перезагружаем метки на карте
        }}
        onCitySelected={setSelectedCityInfo}
      />

      {/* ── Фиксированная шапка волонтёра (мобильная) ── */}
      {isMobile && user?.role === 'volunteer' && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
          zIndex: 600,
          background: 'var(--panel)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 16px',
          height: 56,
        }}>
          {/* Аватар */}
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'var(--green-soft)', border: '2px solid var(--green)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, fontWeight: 700, color: 'var(--green)', flexShrink: 0,
          }}>
            {user.name?.[0]?.toUpperCase() ?? '?'}
          </div>

          {/* Имя + роль */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--txt)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>Волонтёр</div>
          </div>

          {/* Тема */}
          <button
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            style={{
              background: 'var(--surface)', border: '1.5px solid var(--border)',
              borderRadius: 10, width: 36, height: 36, cursor: 'pointer',
              fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {/* Выйти */}
          <button
            onClick={logout}
            style={{
              background: 'var(--surface)', border: '1.5px solid var(--border)',
              borderRadius: 10, height: 36, padding: '0 12px',
              cursor: 'pointer', fontSize: 12, fontWeight: 600,
              color: 'var(--muted)', fontFamily: 'inherit', flexShrink: 0,
            }}
          >
            Выйти
          </button>
        </div>
      )}

      <MapView
        profile={profile}
        route={route}
        theme={theme}
        onThemeToggle={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
        selectedCityInfo={selectedCityInfo}
        sheetFull={isMobile && sheetFull}
        volunteerMode={volunteerMode}
        onVolunteerMapClick={(coords) => {
          setPendingVolunteerCoords(coords)
          setVolunteerMode(false)
          if (isMobile) setSheetFull(true)
        }}
        volunteerMarksKey={volunteerMarksKey}
      />

      {/* ── Мобильная кнопка волонтёра ── */}
      {isMobile && user?.role === 'volunteer' && !sheetFull && !volunteerMode && (
        <button
          onClick={() => {
            setVolunteerMode(true)
          }}
          style={{
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 500,
            background: 'var(--green)',
            color: '#fff',
            border: 'none',
            borderRadius: 50,
            padding: '16px 32px',
            fontSize: 16,
            fontWeight: 700,
            fontFamily: 'inherit',
            boxShadow: '0 4px 24px rgba(26,158,92,.5)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ fontSize: 20 }}>⚠️</span>
          Отметить препятствие
        </button>
      )}

      {/* ── Подсказка в режиме волонтёра ── */}
      {isMobile && user?.role === 'volunteer' && volunteerMode && (
        <div style={{
          position: 'fixed',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 500,
          background: 'rgba(0,0,0,0.75)',
          color: '#fff',
          borderRadius: 50,
          padding: '14px 28px',
          fontSize: 14,
          fontWeight: 600,
          fontFamily: 'inherit',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          whiteSpace: 'nowrap',
          backdropFilter: 'blur(8px)',
        }}>
          <span>👆</span>
          Нажмите на карту
          <button
            onClick={() => setVolunteerMode(false)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: 20,
              color: '#fff',
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: 12,
              fontFamily: 'inherit',
              marginLeft: 4,
            }}
          >
            Отмена
          </button>
        </div>
      )}
    </div>
  )
}

export default App
