import { useQuery } from '@tanstack/react-query'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'

interface HeatmapData {
  hot_numbers: { number: number; count: number }[]
  cold_numbers: { number: number; count: number }[]
  frequency_map: Record<number, number>
  total_draws: number
  analysis_period_years: number
}

function HeatmapGrid({ freqMap, maxCount }: { freqMap: Record<number, number>; maxCount: number }) {
  const numbers = Array.from({ length: 99 }, (_, i) => i + 1)

  function getColor(count: number): string {
    if (maxCount === 0) return 'var(--color-surface)'
    const ratio = count / maxCount
    if (ratio > 0.7) return '#ef4444'   // hot — red
    if (ratio > 0.4) return '#f59e0b'   // warm — amber
    if (ratio > 0.2) return '#3b82f6'   // cool — blue
    return '#1e293b'                     // cold — dark
  }

  return (
    <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(11, 1fr)' }}>
      {numbers.map(n => (
        <div
          key={n}
          className="aspect-square rounded flex items-center justify-center text-xs font-semibold"
          style={{
            background: getColor(freqMap[n] ?? 0),
            color: '#fff',
            fontSize: '10px',
          }}
          title={`${n}: ออก ${freqMap[n] ?? 0} ครั้ง`}
        >
          {n}
        </div>
      ))}
    </div>
  )
}

export default function HeatmapPage() {
  const navigate = useNavigate()

  const { data, isLoading, error } = useQuery({
    queryKey: ['heatmap', 'government'],
    queryFn: () => api.lottery.heatmap('government', 10) as Promise<HeatmapData>,
    staleTime: 1000 * 60 * 60, // 1 hour
  })

  const maxCount = data
    ? Math.max(...Object.values(data.frequency_map))
    : 0

  return (
    <div className="flex flex-col min-h-dvh p-4" style={{ background: 'var(--color-bg)' }}>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/')} style={{ color: 'var(--color-text-muted)' }}>
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
          สถิติย้อนหลัง 10 ปี
        </h1>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <p style={{ color: 'var(--color-text-muted)' }}>กำลังวิเคราะห์ข้อมูล...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-20">
          <p style={{ color: 'var(--color-danger)' }}>ไม่สามารถโหลดข้อมูลได้</p>
        </div>
      )}

      {data && (
        <div className="flex flex-col gap-6">
          {/* Legend */}
          <div className="flex items-center justify-between">
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              วิเคราะห์จาก {data.total_draws} งวด
            </p>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded" style={{ background: '#ef4444' }} /> ร้อน
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded" style={{ background: '#f59e0b' }} /> อุ่น
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded" style={{ background: '#3b82f6' }} /> เย็น
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded" style={{ background: '#1e293b' }} /> หนาว
              </span>
            </div>
          </div>

          {/* Grid */}
          <HeatmapGrid freqMap={data.frequency_map} maxCount={maxCount} />

          {/* Top 10 Hot */}
          <div className="p-4 rounded-2xl" style={{ background: 'var(--color-surface)' }}>
            <h3 className="font-semibold mb-3" style={{ color: 'var(--color-danger)' }}>
              🔥 เลขร้อน Top 10
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.hot_numbers.map(({ number, count }) => (
                <div key={number} className="flex flex-col items-center">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                        style={{ background: '#ef444433', color: '#ef4444' }}>
                    {number.toString().padStart(2, '0')}
                  </span>
                  <span className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                    {count}ครั้ง
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Top 10 Cold */}
          <div className="p-4 rounded-2xl" style={{ background: 'var(--color-surface)' }}>
            <h3 className="font-semibold mb-3" style={{ color: '#3b82f6' }}>
              🧊 เลขเย็น Top 10
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.cold_numbers.map(({ number, count }) => (
                <div key={number} className="flex flex-col items-center">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                        style={{ background: '#3b82f633', color: '#3b82f6' }}>
                    {number.toString().padStart(2, '0')}
                  </span>
                  <span className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                    {count}ครั้ง
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
