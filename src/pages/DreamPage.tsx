import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { api } from '../lib/api'

const STEPS = [
  {
    key: 'animal',
    question: 'ฝันเห็นอะไร?',
    emoji: '👁',
    options: [
      { value: 'snake', label: '🐍 งู' },
      { value: 'fish', label: '🐟 ปลา' },
      { value: 'elephant', label: '🐘 ช้าง' },
      { value: 'tiger', label: '🐯 เสือ' },
      { value: 'bird', label: '🐦 นก' },
      { value: 'dog', label: '🐕 สุนัข' },
      { value: 'cat', label: '🐈 แมว' },
      { value: 'human', label: '👤 คน' },
      { value: 'spirit', label: '👻 วิญญาณ' },
      { value: 'object', label: '📦 สิ่งของ' },
      { value: 'place', label: '🏛 สถานที่' },
      { value: 'other', label: '✨ อื่นๆ' },
    ],
  },
  {
    key: 'feeling',
    question: 'รู้สึกอย่างไรในฝัน?',
    emoji: '💭',
    options: [
      { value: 'fear', label: '😨 กลัว' },
      { value: 'happy', label: '😄 ดีใจ' },
      { value: 'confused', label: '😵 สับสน' },
      { value: 'shocked', label: '😱 ตกใจ' },
      { value: 'neutral', label: '😐 เฉยๆ' },
      { value: 'angry', label: '😡 โกรธ' },
      { value: 'sad', label: '😢 เศร้า' },
    ],
  },
  {
    key: 'context',
    question: 'เกิดขึ้นในบริบทไหน?',
    emoji: '🌙',
    options: [
      { value: 'home', label: '🏠 ที่บ้าน' },
      { value: 'forest', label: '🌳 ป่า' },
      { value: 'water', label: '🌊 น้ำ/ทะเล' },
      { value: 'temple', label: '⛩ วัด' },
      { value: 'still', label: '🧘 อยู่นิ่งๆ' },
      { value: 'chasing', label: '🏃 วิ่งไล่' },
      { value: 'fighting', label: '⚔️ ต่อสู้' },
      { value: 'falling', label: '⬇️ ตกลงมา' },
      { value: 'lost', label: '🔍 หลงทาง' },
      { value: 'flying', label: '🕊 บิน' },
    ],
  },
]

interface DreamResult {
  interpretation: string
  lucky_numbers: number[]
}

export default function DreamPage() {
  const navigate = useNavigate()
  const { lineUid } = useAppStore()
  const [step, setStep] = useState(0)
  const [choices, setChoices] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<DreamResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const currentStep = STEPS[step]

  function selectOption(value: string) {
    const newChoices = { ...choices, [currentStep.key]: value }
    setChoices(newChoices)
    if (step < STEPS.length - 1) {
      setStep(s => s + 1)
    } else {
      submitDream(newChoices)
    }
  }

  async function submitDream(finalChoices: Record<string, string>) {
    if (!lineUid) return
    setLoading(true)
    setError(null)
    try {
      const res = await api.dream.interpret(
        lineUid,
        finalChoices.animal,
        finalChoices.feeling,
        finalChoices.context,
      ) as DreamResult
      setResult(res)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาด'
      setError(msg.includes('daily_limit') ? 'ใช้สิทธิ์ฟรีครบแล้ว กดจ่าย 10฿ เพื่อตีความฝันเพิ่ม' : msg)
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setStep(0)
    setChoices({})
    setResult(null)
    setError(null)
  }

  if (result) {
    return (
      <div className="flex flex-col min-h-dvh p-4" style={{ background: 'var(--color-bg)' }}>
        <button onClick={reset} className="flex items-center gap-1 mb-6"
                style={{ color: 'var(--color-text-muted)' }}>
          <ChevronLeft size={18} /> ตีความใหม่
        </button>
        <div className="flex flex-col items-center gap-6 py-8">
          <div className="text-5xl">✨</div>
          <h2 className="text-xl font-bold text-center" style={{ color: 'var(--color-gold)' }}>
            คำทำนาย
          </h2>
          <div className="w-full p-4 rounded-2xl text-center leading-relaxed"
               style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}>
            {result.interpretation}
          </div>
          <div className="w-full">
            <p className="text-center text-sm mb-3" style={{ color: 'var(--color-text-muted)' }}>
              🍀 เลขมงคลของคุณ
            </p>
            <div className="flex justify-center gap-3">
              {result.lucky_numbers.map((n, i) => (
                <div key={i} className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold"
                     style={{ background: 'var(--color-primary)', color: '#fff' }}>
                  {n.toString().padStart(2, '0')}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-center px-8" style={{ color: 'var(--color-text-muted)' }}>
            เพื่อความบันเทิงเท่านั้น ไม่ใช่คำแนะนำทางการเงิน
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-dvh gap-4"
           style={{ background: 'var(--color-bg)' }}>
        <div className="text-5xl animate-pulse">🔮</div>
        <p style={{ color: 'var(--color-text-muted)' }}>AI กำลังวิเคราะห์ฝันของคุณ...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-dvh gap-4 p-6 text-center"
           style={{ background: 'var(--color-bg)' }}>
        <div className="text-4xl">⚠️</div>
        <p style={{ color: 'var(--color-danger)' }}>{error}</p>
        <button onClick={reset} className="px-6 py-3 rounded-xl font-semibold"
                style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}>
          ลองใหม่
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-dvh p-4" style={{ background: 'var(--color-bg)' }}>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => step > 0 ? setStep(s => s - 1) : navigate('/')}
                style={{ color: 'var(--color-text-muted)' }}>
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>ตีความฝัน</h1>
      </div>
      <div className="flex gap-2 mb-8">
        {STEPS.map((_, i) => (
          <div key={i} className="flex-1 h-1.5 rounded-full transition-colors"
               style={{ background: i <= step ? 'var(--color-primary)' : 'var(--color-surface)' }} />
        ))}
      </div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-3">{currentStep.emoji}</div>
        <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>
          {currentStep.question}
        </h2>
        <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
          ขั้นตอนที่ {step + 1} / {STEPS.length}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {currentStep.options.map(opt => (
          <button key={opt.value} onClick={() => selectOption(opt.value)}
                  className="flex flex-col items-center gap-2 p-3 rounded-2xl transition-transform active:scale-95"
                  style={{ background: 'var(--color-surface)' }}>
            <span className="text-2xl">{opt.label.split(' ')[0]}</span>
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {opt.label.split(' ').slice(1).join(' ')}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
