import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Download, ShieldCheck } from 'lucide-react';
import { Booking, Language } from '../types';

interface QRCodeDisplayProps {
  booking: Booking;
  language?: Language;
  size?: number;
  showActions?: boolean;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  booking,
  language = 'en',
  size = 160,
  showActions = true,
}) => {
  const [copied, setCopied] = React.useState(false);

  // Generate structured QR verification payload
  const qrPayload = JSON.stringify({
    app: 'ParkShare_NCR',
    id: booking.id,
    spotId: booking.spotId,
    spotTitle: booking.spotTitle,
    vehicle: booking.vehicleNumber,
    type: booking.vehicleType,
    duration: `${booking.durationHours}h`,
    fare: booking.totalAmount,
    time: booking.startTime,
    status: booking.status || 'active',
  });

  const handleCopyCode = () => {
    navigator.clipboard.writeText(booking.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQR = () => {
    const svgElement = document.getElementById(`qr-svg-${booking.id}`);
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width + 40;
      canvas.height = img.height + 40;
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 20, 20);
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = `ParkShare_QR_Pass_${booking.id}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-3">
      {/* QR Code Container with Brutalist Neo-Border Styling */}
      <div className="relative bg-white p-4 border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] rounded-xl flex flex-col items-center">
        <div className="bg-yellow-300 px-3 py-1 border-2 border-slate-900 text-[11px] font-black uppercase tracking-wider text-slate-900 mb-3 flex items-center space-x-1 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-900" />
          <span>{language === 'hi' ? 'स्कैन करें / Verification QR' : 'VERIFIED ARRIVAL QR'}</span>
        </div>

        <div className="p-2 bg-white border-2 border-slate-900 rounded-lg">
          <QRCodeSVG
            id={`qr-svg-${booking.id}`}
            value={qrPayload}
            size={size}
            level="H"
            bgColor="#FFFFFF"
            fgColor="#0F172A"
            includeMargin={true}
          />
        </div>

        <div className="mt-3 text-center">
          <span className="text-[10px] text-slate-500 font-bold uppercase block tracking-wider">Pass ID</span>
          <div className="flex items-center space-x-1.5 justify-center">
            <code className="text-xs font-mono font-black text-slate-900 bg-slate-100 px-2 py-0.5 border border-slate-300 rounded">
              {booking.id}
            </code>
            <button
              onClick={handleCopyCode}
              className="p-1 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded border border-slate-400 transition-all"
              title="Copy Booking ID"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-700 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {showActions && (
        <div className="flex items-center space-x-2">
          <button
            id={`btn-download-qr-${booking.id}`}
            onClick={handleDownloadQR}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-yellow-400 font-black text-xs uppercase border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-1.5 transition-all active:translate-x-[1px] active:translate-y-[1px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'QR डाउनलोड करें' : 'Save QR Pass'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
