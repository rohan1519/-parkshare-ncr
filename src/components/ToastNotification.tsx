import React, { useEffect } from 'react';
import { Award, CheckCircle2, Sparkles, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'karma' | 'info';
  onClose: () => void;
}

export const ToastNotification: React.FC<ToastProps> = ({
  message,
  type = 'karma',
  onClose,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className="bg-yellow-400 border-4 border-slate-900 text-slate-900 px-4 py-3 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-3">
        <div className="w-8 h-8 bg-slate-900 text-yellow-400 border-2 border-slate-900 flex items-center justify-center shrink-0 font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
          <Award className="w-5 h-5 animate-bounce" />
        </div>
        <div className="pr-2">
          <span className="text-xs font-black uppercase text-slate-900 block">ParkWise Reward</span>
          <span className="text-xs font-bold text-slate-900">{message}</span>
        </div>
        <button onClick={onClose} className="p-1 text-slate-900 hover:bg-yellow-300 font-black border border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
