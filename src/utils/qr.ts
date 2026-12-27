import QRCode from 'qrcode';

export interface QrCanvasOptions {
  size?: number;
  darkColor?: string;
  lightColor?: string;
}

/**
 * Renders a crisp real QR code onto a canvas element (ink black on off-white).
 */
export async function drawQrToCanvas(
  canvas: HTMLCanvasElement,
  url: string,
  options: QrCanvasOptions = {},
): Promise<void> {
  const { size = 360, darkColor = '#0B0B0F', lightColor = '#F4F1EA' } = options;
  await QRCode.toCanvas(canvas, url, {
    width: size,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: darkColor,
      light: lightColor,
    },
  });
}

export async function generateQrDataUrl(
  url: string,
  options: QrCanvasOptions = {},
): Promise<string> {
  const { size = 360, darkColor = '#0B0B0F', lightColor = '#F4F1EA' } = options;
  return QRCode.toDataURL(url, {
    width: size,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: darkColor,
      light: lightColor,
    },
  });
}
