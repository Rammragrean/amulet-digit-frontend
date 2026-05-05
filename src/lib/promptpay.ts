/**
 * Re-export promptpay QR generator for frontend use.
 * The actual EMVCo implementation lives in the backend lib,
 * but we also need it on the client to render the QR without a round-trip.
 *
 * The backend /api/payment/init returns `qr_payload` (the raw EMVCo string).
 * The frontend passes it to the `qrcode` npm package to render a QR image.
 */

export function generatePromptPayQR(promptpayId: string, amount?: number): string {
  function pad(id: string, value: string) {
    return `${id}${value.length.toString().padStart(2, '0')}${value}`
  }

  function crc16(data: string): string {
    let crc = 0xffff
    for (let i = 0; i < data.length; i++) {
      crc ^= data.charCodeAt(i) << 8
      for (let j = 0; j < 8; j++) {
        crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1
      }
    }
    return (crc & 0xffff).toString(16).toUpperCase().padStart(4, '0')
  }

  let target = promptpayId.replace(/-/g, '').replace(/\s/g, '')
  if (target.length === 10 && target.startsWith('0')) {
    target = '0066' + target.slice(1)
  }

  const guid = pad('00', 'A000000677010111')
  const mobileTag = pad('01', target)
  const merchantAccount = pad('29', guid + mobileTag)
  const amountTag = amount !== undefined ? pad('54', amount.toFixed(2)) : ''

  const payload =
    pad('00', '01') +
    pad('01', '12') +
    merchantAccount +
    pad('53', '764') +
    amountTag +
    pad('58', 'TH') +
    '6304'

  return payload + crc16(payload)
}
