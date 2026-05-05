import { useAppStore } from '../store/useAppStore'
import { ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function HomePage() {
  const { profile } = useAppStore()
  const navigate = useNavigate()

  const cards = [
    {
      icon: '🔮',
      title: 'ตีความฝัน',
      desc: 'AI วิเคราะห์ฝันของคุณ → เลขมงคล',
      color: 'var(--color-primary)',
      path: '/dream',
      badge: profile?.dream_quota.used_today ? 'ใช้แล้ววันนี้' : 'ฟรี 1 ครั้ง/วัน',
    },
    {
      icon: '🎰',
      title: 'ผลหวยล่าสุด',
      desc: 'รัฐบาล • ฮานอย • ลาว',
      color: 'var(--color-gold)',
      path: '/lottery',
      badge: 'อัปเดตทุกงวด',
    },
    {
      icon: '📊',
      title: 'สถิติย้อนหลัง',
      desc: 'Heatmap เลขร้อน-เย็น 10 ปี',
      color: '#06b6d4',
      path: '/heatmap',
      badge: 'ข้อมูล 10 ปี',
    },
  ]

  return (
    <div className="flex flex-col min-h-dvh p-4 gap-4"
         style={{ background: 'var(--color-bg)' }}>
      <div className="pt-6 pb-2 text-center">
        <div className="text-4xl mb-2">🔮</div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-gold)' }}>
          Amulet Digit
        </h1>
        {profile?.display_name && (
          <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
            สวัสดี, {profile.display_name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {cards.map(card => (
          <button key={card.path} onClick={() => navigate(card.path)}
                  className="flex items-center gap-4 p-4 rounded-2xl text-left transition-transform active:scale-95"
                  style={{ background: 'var(--color-surface)' }}>
            <div className="text-3xl w-12 h-12 flex items-center justify-center rounded-xl"
                 style={{ background: `${card.color}22` }}>
              {card.icon}
            </div>
            <div className="flex-1">
              <div className="font-semibold" style={{ color: 'var(--color-text)' }}>{card.title}</div>
              <div className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{card.desc}</div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-xs px-2 py-0.5 rounded-full"
                    style={{ background: `${card.color}33`, color: card.color }}>
                {card.badge}
              </span>
              <ChevronRight size={16} style={{ color: 'var(--color-text-muted)' }} />
            </div>
          </button>
        ))}
      </div>

      <div className="mt-auto pt-4">
        <p className="text-center text-xs px-4" style={{ color: 'var(--color-text-muted)' }}>
          เพื่อความบันเทิงและข้อมูลเชิงสถิติเท่านั้น ไม่ใช่คำแนะนำทางการเงิน
        </p>
      </div>
    </div>
  )
}
