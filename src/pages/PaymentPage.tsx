import { useState, useRef, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronLeft, Upload, Camera, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { api } from '../lib/api'
import QRCode from 'qrcode'

type PaymentStep = 'init' | 'qr' | 'uploading' | 'pending_review' | 'approved' | 'rejected' | 'expired'

interface PaymentState {
  step: PaymentStep
  refCode: string | null
  qrDataUrl: string | null
  amount: number
  message: string | null
  expiresAt: string | null
}

async function makeQrDataUrl(qrPayload: string): Promise<string> {
  return QRCode.toDataURL(qrPayload, {
    width: 280,
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' },
  })
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function StepQR({ state, onUpload }: { state: PaymentState; onUpload: (file: File) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const minutesLeft = state.expiresAt
    ? Math.max(0, Math.floor((new Date(state.expiresAt).getTime() - Date.now()) / 60000))
    : 0

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="text-center">
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>
          โอนเงิน {state.amount}฿
        </h2>
        <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>สแกน QR แล้วอัปโหลดสลิป</p>
      </div>
      {state.qrDataUrl && (
        <div className="p-4 rounded-2xl bg-white shadow-lg">
          <img src={state.qrDataUrl} alt="PromptPay QR" className="w-56 h-56" />
        </div>
      )}
      <div className="w-full p-4 rounded-2xl space-y-2" style={{ background: 'var(--color-surface)' }}>
        <div className="flex justify-between text-sm">
          <span style={{ color: 'var(--color-text-muted)' }}>รหัสอ้างอิง</span>
          <span className="font-mono font-bold" style={{ color: 'var(--color-gold)' }}>{state.refCode}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span style={{ color: 'var(--color-text-muted)' }}>ชื่อบัญชี</span>
          <span style={{ color: 'var(--color-text)' }}>นันทพล วงษ์พรหม</span>
        </div>
        <div className="flex justify-between text-sm">
          <span style={{ color: 'var(--color-text-muted)' }}>ธนาคาร</span>
          <span style={{ color: 'var(--color-text)' }}>Bangkok Bank</span>
        </div>
        <div className="flex justify-between text-sm">
          <span style={{ color: 'var(--color-text-muted)' }}>หมดอายุใน</span>
          <span style={{ color: minutesLeft < 5 ? 'var(--color-danger)' : 'var(--color-text)' }}>
            {minutesLeft} นาที
          </span>
        </div>
      </div>
      <p className="text-xs text-center px-4" style={{ color: 'var(--color-text-muted)' }}>
        ใส่ <strong style={{ color: 'var(--color-gold)' }}>{state.refCode}</strong> ในช่องหมายเหตุ
      </p>
      <input ref={fileRef} type="file" accept="image/*" capture="environment"
             className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) onUpload(f) }} />
      <div className="w-full flex flex-col gap-3">
        <button onClick={() => fileRef.current?.click()}
                className="w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-2"
                style={{ background: 'var(--color-primary)', color: '#fff' }}>
          <Camera size={20} /> ถ่ายภาพสลิป
        </button>
        <button onClick={() => {
          if (fileRef.current) {
            fileRef.current.removeAttribute('capture')
            fileRef.current.click()
            fileRef.current.setAttribute('capture', 'environment')
          }
        }}
                className="w-full py-3 rounded-2xl font-semibold flex items-center justify-center gap-2"
                style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}>
          <Upload size={18} /> เลือกจากคลัง
        </button>
      </div>
    </div>
  )
}

export default function PaymentPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { lineUid } = useAppStore()

  const amount = parseInt(searchParams.get('amount') ?? '10')
  const guruId = searchParams.get('guru_id') ?? 'guru_default'
  const drawId = searchParams.get('draw_id') ?? 'current'

  const [state, setState] = useState<PaymentState>({
    step: 'init', refCode: null, qrDataUrl: null, amount, message: null, expiresAt: null,
  })
  const [initError, setInitError] = useState<string | null>(null)
  const initialized = useRef(false)

  const initPayment = useCallback(async () => {
    if (!lineUid || initialized.current) return
    initialized.current = true
    try {
      const res = await api.payment.init(lineUid, amount, {
        type: amount === 19 ? 'combo' : 'guru',
        guru_id: guruId,
        draw_id: drawId,
      }) as { ref_code: string; qr_payload: string; expires_at: string }
      const qrDataUrl = await makeQrDataUrl(res.qr_payload)
      setState(s => ({ ...s, step: 'qr', refCode: res.ref_code, qrDataUrl, expiresAt: res.expires_at }))
    } catch (err) {
      setInitError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด')
    }
  }, [lineUid, amount, guruId, drawId])

  // Init on first render
  useState(() => { initPayment() })

  async function handleSlipUpload(file: File) {
    setState(s => ({ ...s, step: 'uploading' }))
    try {
      const base64 = await fileToBase64(file)
      const res = await api.payment.uploadSlip(state.refCode!, lineUid!, base64) as { status: string; message: string }
      if (res.status === 'approved') setState(s => ({ ...s, step: 'approved' }))
      else if (res.status === 'pending_review') setState(s => ({ ...s, step: 'pending_review' }))
      else setState(s => ({ ...s, step: 'rejected' }))
    } catch {
      setState(s => ({ ...s, step: 'rejected' }))
    }
  }

  function handleRetry() {
    initialized.current = false
    setState(s => ({ ...s, step: 'init', refCode: null, qrDataUrl: null }))
    initPayment()
  }

  if (initError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-dvh gap-4 p-6 text-center"
           style={{ background: 'var(--color-bg)' }}>
        <div className="text-4xl">⚠️</div>
        <p style={{ color: 'var(--color-danger)' }}>{initError}</p>
        <button onClick={() => navigate(-1)} className="px-6 py-3 rounded-xl"
                style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}>ย้อนกลับ</button>
      </div>
    )
  }

  if (state.step === 'init') {
    return (
      <div className="flex items-center justify-center min-h-dvh" style={{ background: 'var(--color-bg)' }}>
        <div className="text-4xl animate-pulse">💳</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-dvh p-4" style={{ background: 'var(--color-bg)' }}>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} style={{ color: 'var(--color-text-muted)' }}>
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>ชำระเงิน</h1>
      </div>

      {state.step === 'qr' && <StepQR state={state} onUpload={handleSlipUpload} />}

      {state.step === 'uploading' && (
        <div className="flex flex-col items-center gap-4 py-12">
          <div className="text-5xl animate-pulse">🔍</div>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>กำลังตรวจสอบสลิป</h2>
          <p className="text-sm text-center" style={{ color: 'var(--color-text-muted)' }}>
            AI กำลังอ่านสลิปของคุณ 3 รอบ กรุณารอสักครู่...
          </p>
          <div className="flex gap-1 mt-4">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full animate-bounce"
                   style={{ background: 'var(--color-primary)', animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      )}

      {state.step === 'pending_review' && (
        <div className="flex flex-col items-center gap-4 py-12">
          <Clock size={56} style={{ color: 'var(--color-gold)' }} />
          <h2 className="text-xl font-semibold" style={{ color: 'var(--color-text)' }}>อยู่ระหว่างตรวจสอบ</h2>
          <p className="text-sm text-center px-4" style={{ color: 'var(--color-text-muted)' }}>
            ผู้ดูแลระบบกำลังตรวจสอบ ปกติใช้เวลาไม่เกิน 10 นาที
          </p>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            รหัสอ้างอิง: <span className="font-mono" style={{ color: 'var(--color-gold)' }}>{state.refCode}</span>
          </p>
        </div>
      )}

      {state.step === 'approved' && (
        <div className="flex flex-col items-center gap-4 py-12">
          <CheckCircle size={64} style={{ color: 'var(--color-success)' }} />
          <h2 className="text-xl font-semibold" style={{ color: 'var(--color-success)' }}>ปลดล็อกสำเร็จ! 🎉</h2>
          <p className="text-sm text-center" style={{ color: 'var(--color-text-muted)' }}>
            สิทธิ์ของคุณจะใช้งานได้ 24 ชั่วโมง
          </p>
          <button onClick={() => navigate('/')} className="mt-4 px-8 py-3 rounded-2xl font-semibold"
                  style={{ background: 'var(--color-success)', color: '#fff' }}>กลับหน้าหลัก</button>
        </div>
      )}

      {state.step === 'rejected' && (
        <div className="flex flex-col items-center gap-4 py-12">
          <XCircle size={64} style={{ color: 'var(--color-danger)' }} />
          <h2 className="text-xl font-semibold" style={{ color: 'var(--color-danger)' }}>ไม่สามารถยืนยันได้</h2>
          <p className="text-sm text-center px-4" style={{ color: 'var(--color-text-muted)' }}>
            หากท่านได้โอนเงินจริง กรุณาติดต่อ Admin
          </p>
          <button onClick={handleRetry}
                  className="mt-4 px-8 py-3 rounded-2xl font-semibold flex items-center gap-2"
                  style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}>
            <RefreshCw size={16} /> ลองใหม่
          </button>
        </div>
      )}
    </div>
  )
}
