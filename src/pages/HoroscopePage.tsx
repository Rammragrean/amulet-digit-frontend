import { useState, useCallback, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Lock, Ticket, Share2, X, Sparkles, Briefcase, DollarSign, Heart, Leaf, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import { api } from '../lib/api'

interface HoroscopeData {
  date?: string
  career?: string | null
  finance?: string | null
  love?: string | null
  health?: string | null
  lucky_numbers?: number[]
  lucky_color?: string
  overall_score?: number
  meta?: {
    started: boolean
    free_used: boolean
    unlocked_today: string[]
    tickets: number
    next_refresh?: string
  }
}

const T = {
  title:        '\u0E14\u0E39\u0E14\u0E27\u0E07\u0E23\u0E32\u0E22\u0E27\u0E31\u0E19',
  loadingMain:  '\u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E1B\u0E34\u0E14\u0E14\u0E27\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49...',
  loadingSub:   '\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E2D\u0E0B\u0E31\u0E01\u0E04\u0E23\u0E39\u0E48',
  startTitle:   '\u0E40\u0E1B\u0E34\u0E14\u0E14\u0E27\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49',
  startDesc:    '\u0E14\u0E39\u0E04\u0E30\u0E41\u0E19\u0E19\u0E14\u0E27\u0E07 \u0E40\u0E25\u0E02\u0E21\u0E07\u0E04\u0E25 \u0E2A\u0E35\u0E21\u0E07\u0E04\u0E25 \u0E1F\u0E23\u0E35\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19',
  startBtn:     '\u0E40\u0E23\u0E34\u0E48\u0E21\u0E14\u0E39\u0E14\u0E27\u0E07',
  startNote:    '\u0E40\u0E1B\u0E34\u0E14\u0E44\u0E14\u0E49\u0E27\u0E31\u0E19\u0E25\u0E30 1 \u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19',
  freePrefix:   '\u0E40\u0E1B\u0E34\u0E14\u0E14\u0E27\u0E07\u0E1F\u0E23\u0E35 ',
  scoreTitle:   '\u0E04\u0E30\u0E41\u0E19\u0E19\u0E14\u0E27\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49',
  luckyNum:     '\u0E40\u0E25\u0E02\u0E21\u0E07\u0E04\u0E25',
  luckyColor:   '\u0E2A\u0E35\u0E21\u0E07\u0E04\u0E25',
  career:       '\u0E01\u0E32\u0E23\u0E07\u0E32\u0E19',
  finance:      '\u0E01\u0E32\u0E23\u0E40\u0E07\u0E34\u0E19',
  love:         '\u0E04\u0E27\u0E32\u0E21\u0E23\u0E31\u0E01',
  health:       '\u0E2A\u0E38\u0E02\u0E20\u0E32\u0E1E',
  openPrefix:   '\u0E40\u0E1B\u0E34\u0E14\u0E14\u0E39\u0E14\u0E27\u0E07',
  confirmTitle: '\u0E40\u0E1B\u0E34\u0E14\u0E14\u0E27\u0E07',
  useFree:      '\u0E43\u0E0A\u0E49\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E1F\u0E23\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19 \u0E40\u0E1B\u0E34\u0E14\u0E14\u0E39\u0E14\u0E27\u0E07',
  freeSuffix:   '\u0E44\u0E14\u0E49\u0E40\u0E25\u0E22',
  freeUsedMsg:  '\u0E43\u0E0A\u0E49\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E1F\u0E23\u0E35\u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49',
  useTicket:    '\u0E43\u0E0A\u0E49 1 \u0E15\u0E31\u0E4B\u0E27',
  remaining:    '\u0E40\u0E2B\u0E25\u0E37\u0E2D',
  tickets:      '\u0E43\u0E1A',
  buyPrompt:    '\u0E01\u0E23\u0E38\u0E13\u0E32\u0E0B\u0E37\u0E49\u0E2D\u0E15\u0E31\u0E4B\u0E27\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E1B\u0E34\u0E14\u0E14\u0E27\u0E07',
  buyHint:      '\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19 9\u0E3F = 1 \u0E15\u0E31\u0E4B\u0E27',
  cancel:       '\u0E22\u0E01\u0E40\u0E25\u0E34\u0E01',
  buy:          '\u0E0B\u0E37\u0E49\u0E2D\u0E15\u0E31\u0E4B\u0E27',
  opening:      '\u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E1B\u0E34\u0E14...',
  confirm:      '\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19',
  noTickets:    '\u0E44\u0E21\u0E48\u0E21\u0E35\u0E15\u0E31\u0E4B\u0E27\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E1E\u0E2D \u0E01\u0E23\u0E38\u0E13\u0E32\u0E0B\u0E37\u0E49\u0E2D\u0E15\u0E31\u0E4B\u0E27\u0E01\u0E48\u0E2D\u0E19',
  errorGeneral: '\u0E40\u0E01\u0E34\u0E14\u0E02\u0E49\u0E2D\u0E1C\u0E34\u0E14\u0E1E\u0E25\u0E32\u0E14 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48',
  errorLoad:    '\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E42\u0E2B\u0E25\u0E14\u0E14\u0E27\u0E07\u0E44\u0E14\u0E49 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48',
  retry:        '\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48',
  shareToday:   '\u0E41\u0E0A\u0E23\u0E4C\u0E14\u0E27\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49',
  copied:       '\u0E04\u0E31\u0E14\u0E25\u0E2D\u0E01\u0E41\u0E25\u0E49\u0E27! \u0E27\u0E32\u0E07\u0E43\u0E19\u0E41\u0E2D\u0E1B\u0E44\u0E14\u0E49\u0E40\u0E25\u0E22',
  disclaimer:   '\u0E04\u0E33\u0E17\u0E33\u0E19\u0E32\u0E22\u0E21\u0E35\u0E44\u0E27\u0E49\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E1A\u0E31\u0E19\u0E40\u0E17\u0E34\u0E07\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19',
  shareDate:    '\u0E14\u0E27\u0E07\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49',
  shareScore:   '\u0E04\u0E30\u0E41\u0E19\u0E19',
  shareApp:     '\u0E14\u0E39\u0E14\u0E27\u0E07\u0E1F\u0E23\u0E35\u0E17\u0E35\u0E48 Amulet Digit',
  alreadyTitle: '\u0E40\u0E1B\u0E34\u0E14\u0E14\u0E27\u0E07\u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49',
  alreadyDesc:  '\u0E14\u0E27\u0E07\u0E08\u0E30\u0E23\u0E35\u0E40\u0E1F\u0E23\u0E0A\u0E27\u0E31\u0E19\u0E43\u0E2B\u0E21\u0E48',
  ok:           '\u0E15\u0E01\u0E25\u0E07',
  refreshAt:    '\u0E23\u0E35\u0E40\u0E1F\u0E23\u0E0A',
  nextRefresh:  '\u0E23\u0E35\u0E40\u0E1F\u0E23\u0E0A\u0E14\u0E27\u0E07\u0E43\u0E2B\u0E21\u0E48',
  guideNote:    '\u0E01\u0E14\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E40\u0E1B\u0E34\u0E14\u0E2B\u0E21\u0E27\u0E14\u0E14\u0E49\u0E32\u0E19\u0E25\u0E48\u0E32\u0E07\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E14\u0E39\u0E14\u0E27\u0E07\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13',
}

const COLOR_MAP: Record<string, string> = {
  '\u0E41\u0E14\u0E07':           '#e53e3e',
  '\u0E2A\u0E49\u0E21':           '#ed8936',
  '\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E07': '#d69e2e',
  '\u0E17\u0E2D\u0E07':           '#b8945a',
  '\u0E40\u0E02\u0E35\u0E22\u0E27': '#38a169',
  '\u0E19\u0E49\u0E33\u0E40\u0E07\u0E34\u0E19': '#3182ce',
  '\u0E1F\u0E49\u0E32':           '#63b3ed',
  '\u0E21\u0E48\u0E27\u0E07':     '#805ad5',
  '\u0E0A\u0E21\u0E1E\u0E39':     '#d53f8c',
  '\u0E02\u0E32\u0E27':           '#f7fafc',
  '\u0E14\u0E33':                 '#2d3748',
  '\u0E40\u0E17\u0E32':           '#718096',
  '\u0E19\u0E49\u0E33\u0E15\u0E32\u0E25': '#975a16',
  '\u0E04\u0E23\u0E35\u0E21':     '#fefcbf',
}

function getColorHex(name: string): string {
  for (const [k, v] of Object.entries(COLOR_MAP)) {
    if (name.includes(k)) return v
  }
  return '#b8945a'
}

function formatThaiDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  const days = ['\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C','\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C','\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23','\u0E1E\u0E38\u0E18','\u0E1E\u0E24\u0E2B\u0E31\u0E2A','\u0E28\u0E38\u0E01\u0E23\u0E4C','\u0E40\u0E2A\u0E32\u0E23\u0E4C']
  const months = ['\u0E21.\u0E04.','\u0E01.\u0E1E.','\u0E21\u0E35.\u0E04.','\u0E40\u0E21.\u0E22.','\u0E1E.\u0E04.','\u0E21\u0E34.\u0E22.','\u0E01.\u0E04.','\u0E2A.\u0E04.','\u0E01.\u0E22.','\u0E15.\u0E04.','\u0E1E.\u0E22.','\u0E18.\u0E04.']
  return `\u0E27\u0E31\u0E19${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`
}

function ScoreBar({ score }: { score: number }) {
  const pct = (score / 10) * 100
  const color = score >= 8 ? '#38a169' : score >= 6 ? '#b8945a' : '#e53e3e'
  return (
    <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-3)' }}>
      <div className="h-full rounded-full transition-all duration-1000"
           style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

function FullLoadingScreen({ subText }: { subText?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-8">
      <div className="relative flex items-center justify-center">
        <div className="absolute w-32 h-32 rounded-full animate-ping opacity-20"
             style={{ background: 'var(--gradient-gold)' }} />
        <div className="absolute w-24 h-24 rounded-full animate-ping opacity-30"
             style={{ background: 'var(--gradient-gold)', animationDelay: '0.3s' }} />
        <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-2xl"
             style={{ background: 'var(--gradient-gold)', boxShadow: '0 0 40px rgba(184,148,90,0.5)' }}>
          <Sparkles size={36} color="#fff" />
        </div>
      </div>
      <div className="text-center space-y-2">
        <p className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>{T.loadingMain}</p>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{subText ?? T.loadingSub}</p>
      </div>
      <div className="flex gap-2">
        {[0, 1, 2].map(i => (
          <div key={i} className="w-2 h-2 rounded-full animate-bounce"
               style={{ background: 'var(--color-gold-dark)', animationDelay: `${i * 0.2}s`, opacity: 0.7 }} />
        ))}
      </div>
    </div>
  )
}

function EmptyState({ onStart, loading }: { onStart: () => void; loading: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-8 text-center">
      <div className="relative">
        <div className="absolute inset-0 rounded-full blur-2xl opacity-50"
             style={{ background: 'var(--gradient-gold)' }} />
        <div className="relative w-24 h-24 rounded-full flex items-center justify-center"
             style={{ background: 'var(--gradient-gold)', boxShadow: '0 8px 32px rgba(184,148,90,0.4)' }}>
          <Sparkles size={44} color="#fff" />
        </div>
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{T.startTitle}</h2>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{T.startDesc}</p>
      </div>
      <button onClick={onStart} disabled={loading}
              className="w-full max-w-xs py-4 rounded-2xl font-semibold btn-gold shimmer disabled:opacity-50">
        {loading ? T.loadingMain : T.startBtn}
      </button>
      <p className="text-xs" style={{ color: 'var(--color-text-soft)' }}>{T.startNote}</p>
    </div>
  )
}

function AlreadyStartedModal({ onClose, nextRefresh }: { onClose: () => void; nextRefresh?: string }) {
  const refreshTime = nextRefresh
    ? new Date(nextRefresh).toLocaleString('th-TH', {
        hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short',
        timeZone: 'Asia/Bangkok',
      })
    : '00:00'
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
         style={{ background: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div className="w-full max-w-sm rounded-3xl p-6 text-center"
           style={{ background: 'var(--color-surface)' }} onClick={e => e.stopPropagation()}>
        <div className="flex justify-center mb-3">
          <Clock size={32} color="#b8945a" />
        </div>
        <h3 className="text-base font-bold mb-1" style={{ color: 'var(--color-text)' }}>{T.alreadyTitle}</h3>
        <p className="text-sm mb-2" style={{ color: 'var(--color-text-muted)' }}>{T.alreadyDesc}</p>
        <p className="text-xs mb-5" style={{ color: 'var(--color-gold-dark)' }}>
          {T.refreshAt}: {refreshTime}
        </p>
        <button onClick={onClose} className="w-full py-3 rounded-xl font-semibold btn-gold">
          {T.ok}
        </button>
      </div>
    </div>
  )
}

interface ConfirmModalProps {
  category: string
  categoryLabel: string
  freeUsed: boolean
  tickets: number
  onConfirm: () => void
  onCancel: () => void
  onBuyTickets: () => void
  loading: boolean
  error: string | null
}

function ConfirmModal({ category, categoryLabel, freeUsed, tickets, onConfirm, onCancel, onBuyTickets, loading, error }: ConfirmModalProps) {
  const useTicket = freeUsed
  const noTicket = useTicket && tickets <= 0

  const iconMap: Record<string, ReactNode> = {
    career:  <Briefcase size={32} color="#b8945a" />,
    finance: <DollarSign size={32} color="#b8945a" />,
    love:    <Heart size={32} color="#b8945a" />,
    health:  <Leaf size={32} color="#b8945a" />,
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
         style={{ background: 'rgba(0,0,0,0.6)' }} onClick={onCancel}>
      <div className="w-full max-w-sm rounded-3xl p-6 text-center"
           style={{ background: 'var(--color-surface)' }} onClick={e => e.stopPropagation()}>
        <div className="flex justify-center mb-3">{iconMap[category] ?? <Sparkles size={32} color="#b8945a" />}</div>
        <h3 className="text-base font-bold mb-1" style={{ color: 'var(--color-text)' }}>
          {T.confirmTitle}{categoryLabel}
        </h3>

        {!useTicket ? (
          <p className="text-sm mb-5" style={{ color: 'var(--color-text-muted)' }}>
            {T.useFree}{categoryLabel}{T.freeSuffix}
          </p>
        ) : (
          <p className="text-sm mb-5" style={{ color: 'var(--color-text-muted)' }}>
            {T.freeUsedMsg}{!noTicket && ` \u2014 ${T.useTicket} (${T.remaining} ${tickets} ${T.tickets})`}
          </p>
        )}

        {noTicket && (
          <div className="mb-4 p-3 rounded-xl" style={{ background: 'rgba(229,62,62,0.1)' }}>
            <p className="text-sm font-semibold" style={{ color: '#e53e3e' }}>{T.buyPrompt}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>{T.buyHint}</p>
          </div>
        )}

        {error && <p className="text-xs mb-3" style={{ color: '#e53e3e' }}>{error}</p>}

        <div className="flex gap-3">
          <button onClick={onCancel}
                  className="flex-1 py-3 rounded-xl font-semibold text-sm"
                  style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }}>
            {T.cancel}
          </button>
          {noTicket ? (
            <button onClick={onBuyTickets}
                    className="flex-1 py-3 rounded-xl font-semibold text-sm btn-gold">
              {T.buy}
            </button>
          ) : (
            <button onClick={onConfirm} disabled={loading}
                    className="flex-1 py-3 rounded-xl font-semibold text-sm btn-gold shimmer disabled:opacity-50">
              {loading ? T.opening : T.confirm}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function ShareModal({ data, onClose }: { data: HoroscopeData; onClose: () => void }) {
  const shareText = `${T.shareDate} ${data.date ? formatThaiDate(data.date) : ''}\n${T.shareScore}: ${data.overall_score}/10\n${T.luckyNum}: ${(data.lucky_numbers ?? []).join(', ')}\n${T.luckyColor}: ${data.lucky_color}\n\n${T.shareApp}\nhttps://www.amuletdigit.com`
  const appUrl = 'https://www.amuletdigit.com'
  const encoded = encodeURIComponent(shareText)

  const channels = [
    { label: 'LINE',     bg: '#06C755', action: () => window.open(`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(appUrl)}&text=${encoded}`, '_blank') },
    { label: 'IG Post',  bg: '#E1306C', action: () => navigator.clipboard.writeText(shareText).then(() => alert(T.copied)) },
    { label: 'IG Story', bg: '#833AB4', action: () => navigator.clipboard.writeText(shareText).then(() => alert(T.copied)) },
    { label: 'Facebook', bg: '#1877F2', action: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}&quote=${encoded}`, '_blank') },
    { label: 'FB Story', bg: '#1877F2', action: () => navigator.clipboard.writeText(shareText).then(() => alert(T.copied)) },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4"
         style={{ background: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl pb-6"
           style={{ background: 'var(--color-surface)' }} onClick={e => e.stopPropagation()}>
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full" style={{ background: 'var(--color-surface-3)' }} />
        </div>
        <div className="flex items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2">
            <Share2 size={18} style={{ color: 'var(--color-gold-dark)' }} />
            <h3 className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>{T.shareToday}</h3>
          </div>
          <button onClick={onClose} style={{ color: 'var(--color-text-muted)' }}><X size={20} /></button>
        </div>
        <div className="mx-5 mb-4 p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line"
             style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }}>
          {shareText}
        </div>
        <div className="px-5 grid grid-cols-5 gap-2">
          {channels.map(ch => (
            <button key={ch.label} onClick={ch.action}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-transform active:scale-95"
                    style={{ background: 'var(--color-surface-2)' }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white"
                   style={{ background: ch.bg }}>
                {ch.label.slice(0, 2)}
              </div>
              <span className="text-[9px] font-medium text-center leading-tight"
                    style={{ color: 'var(--color-text-muted)' }}>
                {ch.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function CategoryCard({ icon, title, categoryKey, text, onUnlock }: {
  icon: ReactNode; title: string; categoryKey: string; text: string | null | undefined; onUnlock: (k: string) => void
}) {
  const isUnlocked = text !== null && text !== undefined
  return (
    <div className="rounded-2xl overflow-hidden card-amulet">
      <div className="px-4 py-2.5 flex items-center gap-2"
           style={{ borderBottom: '1px solid var(--color-surface-3)' }}>
        {icon}
        <span className="text-xs font-bold flex-1" style={{ color: 'var(--color-gold-dark)' }}>{title}</span>
        {!isUnlocked && <Lock size={12} style={{ color: 'var(--color-text-soft)' }} />}
      </div>
      {isUnlocked ? (
        <div className="px-4 py-3">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text)' }}>{text}</p>
        </div>
      ) : (
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex-1">
            <div className="h-2.5 rounded mb-2" style={{ background: 'var(--color-surface-2)', width: '80%' }} />
            <div className="h-2.5 rounded" style={{ background: 'var(--color-surface-2)', width: '55%' }} />
          </div>
          <button onClick={() => onUnlock(categoryKey)}
                  className="ml-4 flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold btn-gold shimmer">
            {T.openPrefix}{title}
          </button>
        </div>
      )}
    </div>
  )
}

export default function HoroscopePage() {
  const { lineUid } = useAppStore()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [confirmCategory, setConfirmCategory] = useState<string | null>(null)
  const [unlockLoading, setUnlockLoading] = useState(false)
  const [unlockError, setUnlockError] = useState<string | null>(null)
  const [showShare, setShowShare] = useState(false)
  const [startLoading, setStartLoading] = useState(false)
  const [showAlreadyModal, setShowAlreadyModal] = useState<string | undefined>(undefined)

  const QUERY_KEY = ['horoscope', 'today', lineUid]

  const { data, isLoading, isError, refetch } = useQuery<HoroscopeData>({
    queryKey: QUERY_KEY,
    queryFn: () => api.horoscope.today(lineUid!) as Promise<HoroscopeData>,
    enabled: !!lineUid,
    staleTime: 1000 * 30,
  })

  const handleStart = useCallback(async () => {
    if (!lineUid) return
    setStartLoading(true)
    try {
      const result = await api.horoscope.start(lineUid) as HoroscopeData
      // Set cache directly — no refetch needed (causes flash)
      queryClient.setQueryData(QUERY_KEY, result)
      // Sync tickets in profile (non-blocking)
      queryClient.invalidateQueries({ queryKey: ['user', 'profile', lineUid] })
      queryClient.invalidateQueries({ queryKey: ['user', 'stats', lineUid] })
    } catch (err: unknown) {
      const e = err as Error & { code?: string; nextRefresh?: string }
      if (e.code === 'already_started') {
        setShowAlreadyModal(e.nextRefresh ?? '')
        await refetch()
      } else {
        alert(T.errorGeneral)
      }
    } finally {
      setStartLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineUid, queryClient, refetch])

  const handleUnlock = useCallback(async (category: string) => {
    if (!lineUid) return
    setUnlockLoading(true)
    setUnlockError(null)
    try {
      const result = await api.horoscope.unlock(lineUid, category) as { unlocked: string; tickets: number }

      // Optimistic update — keep meta.started=true, add unlocked category
      queryClient.setQueryData<HoroscopeData>(QUERY_KEY, old => {
        if (!old) return old
        const prevUnlocked = old.meta?.unlocked_today ?? []
        const newUnlocked = prevUnlocked.includes(category) ? prevUnlocked : [...prevUnlocked, category]
        // Need actual text — refetch in background to fill in
        return {
          ...old,
          [category]: '\u2026', // placeholder while we refetch
          meta: {
            ...(old.meta ?? { started: true, free_used: false, unlocked_today: [], tickets: 0 }),
            started: true,
            free_used: newUnlocked.length > 0,
            unlocked_today: newUnlocked,
            tickets: result.tickets,
          },
        }
      })
      setConfirmCategory(null)

      // Refetch to get actual text content (background, no flash)
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
      // Sync ticket count in other pages
      queryClient.invalidateQueries({ queryKey: ['user', 'profile', lineUid] })
      queryClient.invalidateQueries({ queryKey: ['user', 'stats', lineUid] })
    } catch (err: unknown) {
      const e = err as Error & { code?: string }
      setUnlockError(e.code === 'no_tickets' ? T.noTickets : T.errorGeneral)
    } finally {
      setUnlockLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineUid, queryClient])

  const categories = [
    { key: 'career',  icon: <Briefcase  size={16} style={{ color: 'var(--color-gold-dark)' }} />, label: T.career },
    { key: 'finance', icon: <DollarSign size={16} style={{ color: 'var(--color-gold-dark)' }} />, label: T.finance },
    { key: 'love',    icon: <Heart      size={16} style={{ color: 'var(--color-gold-dark)' }} />, label: T.love },
    { key: 'health',  icon: <Leaf       size={16} style={{ color: 'var(--color-gold-dark)' }} />, label: T.health },
  ]

  const meta = data?.meta ?? { started: false, free_used: false, unlocked_today: [], tickets: 0 }
  const freeLeft = meta.unlocked_today.length === 0 ? 1 : 0
  const started = meta.started

  // Initial loading OR Gemini gen loading
  if (isLoading || startLoading) {
    return (
      <div className="flex flex-col min-h-dvh" style={{ background: 'var(--color-bg)' }}>
        <div className="px-4 pt-6 pb-3">
          <h1 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{T.title}</h1>
        </div>
        <FullLoadingScreen />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-dvh pb-6" style={{ background: 'var(--color-bg)' }}>

      {confirmCategory && data && (
        <ConfirmModal
          category={confirmCategory}
          categoryLabel={categories.find(c => c.key === confirmCategory)?.label ?? ''}
          freeUsed={meta.unlocked_today.length > 0}
          tickets={meta.tickets}
          onConfirm={() => handleUnlock(confirmCategory)}
          onCancel={() => { setConfirmCategory(null); setUnlockError(null) }}
          onBuyTickets={() => { setConfirmCategory(null); navigate('/store') }}
          loading={unlockLoading}
          error={unlockError}
        />
      )}

      {showShare && data && <ShareModal data={data} onClose={() => setShowShare(false)} />}

      {showAlreadyModal !== undefined && (
        <AlreadyStartedModal onClose={() => setShowAlreadyModal(undefined)} nextRefresh={showAlreadyModal} />
      )}

      <div className="px-4 pt-6 pb-3 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{T.title}</h1>
            {started && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                    style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }}>
                {T.freePrefix}{freeLeft}/1
              </span>
            )}
          </div>
          {data?.date && (
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
              {formatThaiDate(data.date)}
            </p>
          )}
          {started && data?.meta?.next_refresh && (
            <p className="text-[10px] mt-0.5 flex items-center gap-1" style={{ color: 'var(--color-text-soft)' }}>
              <Clock size={10} />
              {T.nextRefresh}: {new Date(data.meta.next_refresh).toLocaleString('th-TH', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' })} น.
            </p>
          )}
        </div>
        <button onClick={() => navigate('/store')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
                style={{ background: 'var(--color-surface-2)' }}>
          <Ticket size={14} style={{ color: 'var(--color-gold-dark)' }} />
          <span className="text-xs font-bold" style={{ color: 'var(--color-text)' }}>{meta.tickets}</span>
        </button>
      </div>

      {isError && (
        <div className="mx-4 p-6 rounded-2xl card-amulet text-center">
          <p className="text-sm mb-4" style={{ color: 'var(--color-text-muted)' }}>{T.errorLoad}</p>
          <button onClick={() => refetch()} className="px-6 py-2.5 rounded-xl font-semibold btn-gold">
            {T.retry}
          </button>
        </div>
      )}

      {!started && !isError && (
        <EmptyState onStart={handleStart} loading={startLoading} />
      )}

      {started && data && (
        <>
          <div className="mx-4 mb-4 p-5 rounded-3xl text-center"
               style={{ background: 'var(--gradient-gold)' }}>
            <div className="flex justify-center mb-2">
              <Sparkles size={40} color="#fff" />
            </div>
            <p className="text-white text-xs font-semibold mb-3 opacity-80">{T.scoreTitle}</p>
            <div className="text-5xl font-bold text-white mb-1">
              {data.overall_score}<span className="text-2xl opacity-70">/10</span>
            </div>
            <div className="mx-auto w-48 mt-3">
              <ScoreBar score={data.overall_score ?? 0} />
            </div>
          </div>

          <div className="mx-4 mb-4 grid grid-cols-2 gap-3">
            <div className="p-3 rounded-2xl card-amulet">
              <p className="text-[10px] font-bold mb-2" style={{ color: 'var(--color-gold-dark)' }}>{T.luckyNum}</p>
              <div className="flex gap-1.5 flex-wrap">
                {(data.lucky_numbers ?? []).map((n, i) => (
                  <div key={i} className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold"
                       style={{ background: 'var(--gradient-gold)', color: '#fff' }}>
                    {n.toString().padStart(2, '0')}
                  </div>
                ))}
              </div>
            </div>
            <div className="p-3 rounded-2xl card-amulet flex flex-col justify-between">
              <p className="text-[10px] font-bold mb-2" style={{ color: 'var(--color-gold-dark)' }}>{T.luckyColor}</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full border-2 flex-shrink-0"
                     style={{ background: getColorHex(data.lucky_color ?? ''), borderColor: 'var(--color-surface-3)' }} />
                <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{data.lucky_color}</span>
              </div>
            </div>
          </div>

          <div className="mx-4 mb-1 text-center">
            <p className="text-[10px] flex items-center justify-center gap-1" style={{ color: 'var(--color-text-soft)' }}>
              <Sparkles size={10} />
              {T.guideNote}
            </p>
          </div>

          <div className="mx-4 flex flex-col gap-3">
            {categories.map(cat => (
              <CategoryCard
                key={cat.key}
                icon={cat.icon}
                title={cat.label}
                categoryKey={cat.key}
                text={(data as unknown as Record<string, string | null | undefined>)[cat.key]}
                onUnlock={setConfirmCategory}
              />
            ))}
          </div>

          <button onClick={() => setShowShare(true)}
                  className="mx-4 mt-5 py-3.5 rounded-2xl font-semibold flex items-center justify-center gap-2"
                  style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }}>
            <Share2 size={16} />
            {T.shareToday}
          </button>

          <p className="text-center text-[10px] mt-4 px-6" style={{ color: 'var(--color-text-soft)' }}>
            {T.disclaimer}
          </p>
        </>
      )}
    </div>
  )
}
