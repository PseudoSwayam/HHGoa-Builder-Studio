import QRCode from 'qrcode';

/** Generates a brand-colored QR PNG data URL for a share URL. Single source of QR options. */
export function generateQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 220,
    margin: 1,
    color: { dark: '#0B6839', light: '#FFFBE800' },
  });
}
