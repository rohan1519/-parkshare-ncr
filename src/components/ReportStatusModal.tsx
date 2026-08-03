import React, { useState } from 'react';
import { ParkingSpot, Language, CrowdReport } from '../types';
import { X, Radio, Award, ThumbsUp, Send, AlertTriangle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReportStatusModalProps {
  spot: ParkingSpot | null;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onSubmitReport: (spotId: string, newReport: CrowdReport, newVacantCount: number) => void;
}

export const ReportStatusModal: React.FC<ReportStatusModalProps> = ({
  spot,
  isOpen,
  onClose,
  language,
  onSubmitReport,
}) => {
  if (!isOpen || !spot) return null;

  const [status, setStatus] = useState<'empty' | 'moderate' | 'full'>('empty');
  const [estimatedCount, setEstimatedCount] = useState<number>(Math.max(1, spot.vacantSpots));
  const [notes, setNotes] = useState('');
  const [reporterName, setReporterName] = useState('Driver ' + Math.floor(100 + Math.random() * 900));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalCount = estimatedCount;
    if (status === 'full') finalCount = 0;

    const report: CrowdReport = {
      id: `rep-${Date.now()}`,
      timestamp: new Date().toISOString(),
      status,
      vacantCountEstimate: finalCount,
      reporterName: reporterName || 'Community Driver',
      notes: notes.trim(),
      upvotes: 1,
    };

    // Confetti burst for crowdsource reward
    confetti({
      particleCount: 60,
      spread: 50,
      origin: { y: 0.6 },
    });

    onSubmitReport(spot.id, report, finalCount);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        id="report-status-modal"
        className="relative w-full max-w-lg bg-white border-4 border-slate-900 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] overflow-hidden my-auto text-slate-900"
      >
        {/* Header */}
        <div className="p-4 bg-yellow-400 border-b-4 border-slate-900 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 bg-slate-900 text-yellow-400 border-2 border-slate-900 flex items-center justify-center font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-black uppercase text-slate-900">
                {language === 'hi' ? 'लाइव पार्किंग स्थिति अपडेट करें' : 'Update Live Parking Status'}
              </h3>
              <p className="text-xs text-slate-900 font-bold truncate max-w-[240px]">
                {language === 'hi' && spot.titleHi ? spot.titleHi : spot.title}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 bg-white text-slate-900 hover:bg-slate-100 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Karma Reward Banner */}
        <div className="bg-yellow-100 border-b-2 border-slate-900 px-4 py-2 flex items-center justify-between text-xs text-slate-900 font-black">
          <div className="flex items-center space-x-1.5">
            <Award className="w-4 h-4 text-yellow-600" />
            <span>
              {language === 'hi'
                ? 'रिपोर्ट करने पर आपको मिलेंगे +15 Karma Points!'
                : 'Earn +15 Karma Points for updating this spot!'}
            </span>
          </div>
          <span className="font-black bg-yellow-400 border border-slate-900 px-1.5 py-0.5 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">+15 Karma</span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 text-slate-900 bg-slate-50">
          
          {/* Status radio picker */}
          <div>
            <label className="block text-xs font-black uppercase text-slate-900 mb-2">
              {language === 'hi' ? 'अभी वहां क्या स्थिति है?' : 'What is the current availability status?'}
            </label>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStatus('empty')}
                className={`p-3 border-2 border-slate-900 text-center transition-all ${
                  status === 'empty'
                    ? 'bg-green-400 text-slate-900 font-black shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                    : 'bg-white text-slate-700 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-100'
                }`}
              >
                <div className="text-lg mb-1">🟢</div>
                <div className="text-xs font-black uppercase">
                  {language === 'hi' ? 'खाली (Vacant)' : 'Vacant'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setStatus('moderate')}
                className={`p-3 border-2 border-slate-900 text-center transition-all ${
                  status === 'moderate'
                    ? 'bg-yellow-400 text-slate-900 font-black shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                    : 'bg-white text-slate-700 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-100'
                }`}
              >
                <div className="text-lg mb-1">🟡</div>
                <div className="text-xs font-black uppercase">
                  {language === 'hi' ? 'मध्यम (Moderate)' : 'Moderate'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatus('full');
                  setEstimatedCount(0);
                }}
                className={`p-3 border-2 border-slate-900 text-center transition-all ${
                  status === 'full'
                    ? 'bg-red-400 text-slate-900 font-black shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                    : 'bg-white text-slate-700 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-100'
                }`}
              >
                <div className="text-lg mb-1">🔴</div>
                <div className="text-xs font-black uppercase">
                  {language === 'hi' ? 'फूल (Full)' : 'Full'}
                </div>
              </button>
            </div>
          </div>

          {/* Vacant slots count estimate */}
          {status !== 'full' && (
            <div>
              <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                {language === 'hi'
                  ? 'कितने खाली स्लॉट अनुमानित हैं?'
                  : 'Estimated Vacant Slots Count'}
              </label>
              <input
                type="number"
                min="1"
                max={spot.totalSpots}
                value={estimatedCount}
                onChange={(e) => setEstimatedCount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-black text-base shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
              />
            </div>
          )}

          {/* Driver Note */}
          <div>
            <label className="block text-xs font-black uppercase text-slate-900 mb-1">
              {language === 'hi'
                ? 'कोई टिप या नोट (Optional Note)'
                : 'Note for other drivers (Optional)'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'उदा. बेसमेंट 2 खाली है, या बाहर चालान कट रहा है'
                  : 'e.g. Lower level empty, or guard is helping park'
              }
              className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-bold text-xs shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
            />
          </div>

          {/* Reporter Name */}
          <div>
            <label className="block text-xs font-black uppercase text-slate-900 mb-1">
              {language === 'hi' ? 'आपका नाम (Display Name)' : 'Your Name'}
            </label>
            <input
              type="text"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-bold text-xs shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-black text-xs uppercase border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center justify-center space-x-1.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <Send className="w-4 h-4" />
            <span>
              {language === 'hi'
                ? 'लाइव स्टेटस शेयर करें (+15 Karma)'
                : 'Publish Live Update (+15 Karma)'}
            </span>
          </button>

        </form>
      </div>
    </div>
  );
};
