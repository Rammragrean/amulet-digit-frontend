import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Home, Sparkles, BarChart2, Ticket } from 'lucide-react'
import { useLiffAuth } from './hooks/useLiffAuth'
import HomePage from './pages/HomePage'
import DreamPage from './pages/DreamPage'
import LotteryPage from './pages/LotteryPage'
import HeatmapPage from './pages/HeatmapPage'
import PaymentPage from './pages/PaymentPage'

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-dvh gap-4"
         style={{ background: 'var(--color-bg)' }}>
      <div className="text-5xl animate-pulse">🔮</div>
      <p style={{ color: 'var(--color-text-muted)' }}>กำลังโหลด...</p>
    </div>
  )
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-dvh gap-4 p-6 text-center"
         style={{ background: 'var(--color-bg)' }}>
      <div className="text-5xl">⚠️</div>
      <p style={{ color: 'var(--color-danger)' }}>{message}</p>
      <button onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-xl font-semibold"
              style={{ background: 'var(--color-primary)', color: '#fff' }}>
        ลองใหม่
      </button>
    </div>
  )
}

function BottomNav() {
  const navItems = [
    { to: '/',        icon: <Home size={22} />,     label: 'หน้าแรก' },
    { to: '/dream',   icon: <Sparkles size={22} />, label: 'ตีความฝัน' },
    { to: '/lottery', icon: <Ticket size={22} />,   label: 'ผลหวย' },
    { to: '/heatmap', icon: <BarChart2 size={22} />,label: 'สถิติ' },
  ]

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50"
         style={{ background: 'var(--color-surface)', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
      <div className="flex items-center justify-around py-2">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}
                   className={({ isActive }) =>
                     `flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors ${
                       isActive ? 'text-[var(--color-gold)]' : 'text-[var(--color-text-muted)]'
                     }`
                   }>
            {item.icon}
            <span className="text-xs">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default function App() {
  const { ready, error } = useLiffAuth()

  if (!ready) return <LoadingScreen />
  if (error) return <ErrorScreen message={error} />

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-dvh pb-16">
        <Routes>
          <Route path="/"        element={<HomePage />} />
          <Route path="/dream"   element={<DreamPage />} />
          <Route path="/lottery" element={<LotteryPage />} />
          <Route path="/heatmap" element={<HeatmapPage />} />
          <Route path="/payment" element={<PaymentPage />} />
        </Routes>
      </div>
      <BottomNav />
    </BrowserRouter>
  )
}
