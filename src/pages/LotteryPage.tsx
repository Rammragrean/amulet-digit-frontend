import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'

interface LotteryResult {
  draw_date: string
  draw_type: string
  numbers: number[]
  first_prize: number | null
}

function NumberBadge({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-lg font-bold"
          style={{ background: 'var(--color-surface-2)', color: 'var(--color-gold)' }}>
      {n.toString().padStart(2, '0')}
    </span>
  )
}

function LotteryCard({ type, label }: { type: string; label: string }) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['lottery', type],
    queryFn: () => api.lottery.latest(type) as Promise<LotteryResult>,
    staleTime: 1000 * 60 * 10,
  })

  return (
    <div className="p-4 rounded-2xl" style={{ background: 'var(--color-surface)' }}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold" style={{ color: 'var(--color-text)' }}>{label}</h3>
        <button onClick={() => refetch()} style={{ color: 'var(--color-text-muted)' }}>
          <RefreshCw size={16} />
        </button>
      </div>

      {isLoading && (
        <p style={{ color: 'var(--color-text-muted)' }} className="text-sm">กำลังโหลด...</p>
      )}

      {error && (
        <p style={{ color: 'var(--color-danger)' }} className="text-sm">ไม่พบข้อมูล</p>
      )}

      {data && (
        <>
          <p className="text-xs mb-3" style={{ color: 'var(--color-text-muted)' }}>
            งวดวันที่ {data.draw_date}
          </p>
          {data.first_prize && (
            <div className="mb-3">
              <p className="text-xs mb-1" style={{ color: 'var(--color-text-muted)' }}>🥇 รางวัลที่ 1</p>
              <span className="text-2xl font-bold" style={{ color: 'var(--color-gold)' }}>
                {data.first_prize.toString().padStart(6, '0')}
              </span>
            </div>
          )}
          {data.numbers.length > 0 && (
            <div>
              <p className="text-xs mb-2" style={{ color: 'var(--color-text-muted)' }}>ตัวเลขทั้งหมด</p>
              <div className="flex flex-wrap gap-2">
                {data.numbers.map((n, i) => <NumberBadge key={i} n={n} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function LotteryPage() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col min-h-dvh p-4" style={{ background: 'var(--color-bg)' }}>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/')} style={{ color: 'var(--color-text-muted)' }}>
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>ผลหวยล่าสุด</h1>
      </div>

      <div className="flex flex-col gap-4">
        <LotteryCard type="government" label="🇹🇭 หวยรัฐบาล" />
        <LotteryCard type="hanoi" label="🇻🇳 หวยฮานอย" />
        <LotteryCard type="lao" label="🇱🇦 หวยลาว" />
      </div>

      <p className="text-center text-xs mt-6 px-4" style={{ color: 'var(--color-text-muted)' }}>
        ข้อมูลเพื่อการศึกษาเท่านั้น อัปเดตอัตโนมัติทุกงวด
      </p>
    </div>
  )
}
