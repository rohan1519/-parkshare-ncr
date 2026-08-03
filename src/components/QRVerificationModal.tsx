import React, { useState } from 'react';
import { X, QrCode, CheckCircle2, AlertTriangle, Camera, Search, ShieldCheck, Sparkles, Car, Clock, Phone, ArrowRight } from 'lucide-react';
import { Booking, Language } from '../types';

interface QRVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: Booking[];
  language: Language;
  onVerifyBooking?: (bookingId: string) => void;
}

export const QRVerificationModal: React.FC<QRVerificationModalProps> = ({
  isOpen,
  onClose,
  bookings,
  language,
  onVerifyBooking,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [isScanningCamera, setIsScanningCamera] = useState(false);
  const [verifiedResult, setVerifiedResult] = useState<{
    success: boolean;
    booking?: Booking;
    message: string;
    verifiedTime?: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleVerifyCode = (codeToVerify: string) => {
    const trimmed = codeToVerify.trim();
    if (!trimmed) return;

    let targetId = trimmed;

    // Try parsing as JSON if full QR payload was pasted/scanned
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed.id) {
        targetId = parsed.id;
      }
    } catch {
      // Not JSON, treat as raw ID string
    }

    const foundBooking = bookings.find(
      (b) => b.id.toLowerCase() === targetId.toLowerCase() || b.vehicleNumber.toLowerCase() === targetId.toLowerCase()
    );

    if (foundBooking) {
      const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setVerifiedResult({
        success: true,
        booking: foundBooking,
        message: language === 'hi' ? 'पास सफलतापूर्वक सत्यापित हो गया!' : 'PARKING PASS VERIFIED & CONFIRMED!',
        verifiedTime: timeNow,
      });

      if (onVerifyBooking) {
        onVerifyBooking(foundBooking.id);
      }
    } else {
      setVerifiedResult({
        success: false,
        message: language === 'hi' ? 'अमान्य कोड या बुकिंग नहीं मिली।' : 'Invalid QR pass code or booking not found.',
      });
    }
  };

  const handleSimulateCameraScan = (booking: Booking) => {
    setIsScanningCamera(true);
    setVerifiedResult(null);

    setTimeout(() => {
      setIsScanningCamera(false);
      handleVerifyCode(booking.id);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        id="qr-verification-modal"
        className="relative w-full max-w-xl bg-white border-4 border-slate-900 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] overflow-hidden my-auto max-h-[92vh] flex flex-col text-slate-900"
      >
        {/* Header */}
        <div className="p-4 bg-emerald-400 border-b-4 border-slate-900 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 bg-slate-900 text-emerald-400 border-2 border-slate-900 flex items-center justify-center font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase text-slate-900">
                {language === 'hi' ? 'QR वेरिफिकेशन व एंट्री पास' : 'Owner QR Verification'}
              </h2>
              <p className="text-xs text-slate-900 font-bold">
                {language === 'hi' ? 'ड्राइवर का QR कोड स्कैन करके आगमन पुष्टि करें' : 'Scan arriving driver QR code to verify spot booking'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 bg-white hover:bg-slate-100 text-slate-900 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50">
          
          {/* Live Camera Scanner Simulation Box */}
          <div className="bg-slate-900 text-white p-4 border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] rounded-xl relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
                <Camera className="w-4 h-4 animate-pulse text-emerald-400" />
                <span>{language === 'hi' ? 'लाइव QR कैमरा स्कैनर' : 'LIVE SCANNER VIEW'}</span>
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded font-mono font-bold">
                READY
              </span>
            </div>

            {/* Viewfinder Target */}
            <div className="relative w-full h-44 bg-slate-950 border-2 border-dashed border-emerald-500/50 rounded-lg flex flex-col items-center justify-center overflow-hidden">
              {isScanningCamera ? (
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs font-black text-emerald-400 uppercase tracking-widest animate-pulse">
                    {language === 'hi' ? 'क्यूआर कोड स्कैन हो रहा है...' : 'Scanning QR Pass...'}
                  </span>
                </div>
              ) : (
                <>
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/10 to-transparent animate-pulse pointer-events-none"></div>
                  <QrCode className="w-16 h-16 text-emerald-500/60 mb-2" />
                  <p className="text-xs font-bold text-slate-300 text-center px-4">
                    {language === 'hi'
                      ? 'कैमरे के सामने ड्राइवर का फोन QR पास रखें'
                      : 'Point host camera at driver phone QR Pass or select active booking below'}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Quick Verification Code Search Form */}
          <div className="bg-white p-4 border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] space-y-3">
            <label className="block text-xs font-black uppercase text-slate-900">
              {language === 'hi' ? 'मैन्युअल पास ID या नंबर प्लेट डालें' : 'Manual Pass Code or Vehicle Number'}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="e.g. PARK-17482937 or UP14-AB-1234"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border-2 border-slate-900 text-slate-900 font-mono font-bold text-sm focus:outline-none focus:bg-yellow-50"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleVerifyCode(searchInput);
                  }}
                />
              </div>
              <button
                id="btn-verify-manual-code"
                onClick={() => handleVerifyCode(searchInput)}
                className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-900 font-black text-xs uppercase border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all active:translate-x-[1px] active:translate-y-[1px]"
              >
                {language === 'hi' ? 'जांचें' : 'Verify'}
              </button>
            </div>
          </div>

          {/* Active Bookings Quick Scan List */}
          {bookings.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                  {language === 'hi' ? 'त्वरित स्कैन हेतु हाल की बुकिंग्स' : 'Quick Test: Active Driver Passes'}
                </span>
                <span className="text-[11px] text-slate-600 font-bold">{bookings.length} passes active</span>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center justify-between hover:bg-yellow-50 transition-all"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-black text-xs text-slate-900">{b.vehicleNumber}</span>
                        <span className="text-[10px] bg-slate-900 text-yellow-400 font-mono font-bold px-1.5 py-0.5 rounded">
                          {b.id}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-600 font-bold block truncate max-w-[220px]">
                        {b.spotTitle}
                      </span>
                    </div>

                    <button
                      id={`btn-simulate-scan-${b.id}`}
                      onClick={() => handleSimulateCameraScan(b)}
                      className="px-2.5 py-1 bg-yellow-400 hover:bg-yellow-300 text-slate-900 border-2 border-slate-900 text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-1"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>{language === 'hi' ? 'स्कैन करें' : 'Scan'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Verification Result Display */}
          {verifiedResult && (
            <div
              className={`p-4 border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] animate-fade-in ${
                verifiedResult.success ? 'bg-emerald-100' : 'bg-red-100'
              }`}
            >
              <div className="flex items-start space-x-3">
                {verifiedResult.success ? (
                  <CheckCircle2 className="w-8 h-8 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-8 h-8 text-red-600 shrink-0 mt-0.5" />
                )}

                <div className="space-y-2 flex-1">
                  <div>
                    <h4
                      className={`text-base font-black uppercase ${
                        verifiedResult.success ? 'text-emerald-950' : 'text-red-950'
                      }`}
                    >
                      {verifiedResult.message}
                    </h4>
                    {verifiedResult.verifiedTime && (
                      <p className="text-xs font-bold text-emerald-800">
                        Arrival verified at: {verifiedResult.verifiedTime}
                      </p>
                    )}
                  </div>

                  {verifiedResult.booking && (
                    <div className="bg-white p-3 border-2 border-slate-900 text-xs font-mono font-bold space-y-1.5 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      <div className="flex justify-between">
                        <span className="text-slate-600">SPOT LOCATION:</span>
                        <span className="font-black text-slate-900">{verifiedResult.booking.spotTitle}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">VEHICLE NUMBER:</span>
                        <span className="font-black text-blue-700">{verifiedResult.booking.vehicleNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">RESERVATION FARE:</span>
                        <span className="font-black text-green-700">₹{verifiedResult.booking.totalAmount} (PAID)</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-1">
                        <span className="text-slate-600">HOST BONUS:</span>
                        <span className="font-black text-amber-600 flex items-center">
                          <Sparkles className="w-3 h-3 mr-1 text-amber-500" />
                          +10 Host Karma Earned
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
