import QRCode from 'qrcode';

export interface PixEmvOptions {
  pixKey: string;
  merchantName?: string;
  merchantCity?: string;
  amount?: number;
  txId?: string;
}

function formatTlv(id: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${id}${len}${value}`;
}

function normalizeAscii(text: string, maxLength: number): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function sanitizeTxId(txId?: string): string {
  if (!txId) return '***';
  const cleaned = txId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 25);
  return cleaned.length > 0 ? cleaned : '***';
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Builds a Brazilian Central Bank compliant EMVCo PIX BR Code (PIX Copia e Cola).
 */
export function generatePixPayload({
  pixKey,
  merchantName = 'Adriano Ledio',
  merchantCity = 'Rio de Janeiro',
  amount,
  txId,
}: PixEmvOptions): string {
  const cleanKey = pixKey.trim();
  const cleanName = normalizeAscii(merchantName, 25) || 'Adriano Ledio';
  const cleanCity = normalizeAscii(merchantCity, 15) || 'Rio de Janeiro';
  const cleanTxId = sanitizeTxId(txId);

  const merchantAccountInfo =
    formatTlv('00', 'br.gov.bcb.pix') + formatTlv('01', cleanKey);

  const parts: string[] = [
    formatTlv('00', '01'),
    formatTlv('26', merchantAccountInfo),
    formatTlv('52', '0000'),
    formatTlv('53', '986'),
  ];

  if (typeof amount === 'number' && !isNaN(amount) && amount > 0) {
    parts.push(formatTlv('54', amount.toFixed(2)));
  }

  parts.push(
    formatTlv('58', 'BR'),
    formatTlv('59', cleanName),
    formatTlv('60', cleanCity),
    formatTlv('62', formatTlv('05', cleanTxId))
  );

  const payloadWithoutCrc = parts.join('') + '6304';
  return payloadWithoutCrc + crc16Ccitt(payloadWithoutCrc);
}

export async function generatePixQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  });
}
