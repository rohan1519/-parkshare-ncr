import React, { useState } from 'react';
import { Language, ParkingSpot } from '../types';
import { X, Bot, Send, Sparkles, User, RefreshCw } from 'lucide-react';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  spots: ParkingSpot[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  language,
  spots,
}) => {
  if (!isOpen) return null;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text:
        language === 'hi'
          ? 'नमस्ते! मैं ParkWise AI हूँ। गाज़ियाबाद या दिल्ली-NCR में पार्किंग खोजने, प्राइवेट ड्राइववे की सही कीमत जानने या ट्रैफिक नियमों के लिए मुझसे कुछ भी पूछें!'
          : 'Hello! I am ParkWise AI. Ask me anything about finding parking in Ghaziabad, Delhi-NCR, estimating private spot rates, or local parking rules!',
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const suggestedPrompts =
    language === 'hi'
      ? [
          'RDC Ghaziabad me car parking kidhar hai?',
          'Connaught Place Delhi me EV charger parking batao',
          'Indirapuram me mera driveway hai, kitna charge karu?',
        ]
      : [
          'Find EV parking in Sector 62 Noida',
          'Where is free street parking in Ghaziabad?',
          'What is safe rate to rent my driveway in CP Delhi?',
        ];

  const handleSendMessage = async (textToSend?: string) => {
    const prompt = (textToSend || inputPrompt).trim();
    if (!prompt || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: prompt,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          language,
          spotContext: spots.slice(0, 5).map((s) => ({
            title: s.title,
            locality: s.locality,
            city: s.city,
            price: s.pricePerHour,
            vacant: s.vacantSpots,
            type: s.spotType,
          })),
        }),
      });

      const data = await res.json();
      const aiMsgText =
        data.reply ||
        data.fallbackReply ||
        (language === 'hi'
          ? 'माफ़ कीजिए, अभी जवाब लोड नहीं हो पाया।'
          : 'Sorry, could not generate response.');

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: aiMsgText,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text:
            language === 'hi'
              ? 'नेटवर्क समस्या। कृपया पुनः प्रयास करें।'
              : 'Network error. Please try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end">
      <div
        id="ai-assistant-drawer"
        className="w-full max-w-md bg-white border-l-4 border-slate-900 h-full flex flex-col shadow-2xl animate-slide-left text-slate-900"
      >
        {/* Drawer Header */}
        <div className="p-4 bg-yellow-400 border-b-4 border-slate-900 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 bg-slate-900 text-yellow-400 border-2 border-slate-900 flex items-center justify-center font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase text-slate-900 flex items-center space-x-1.5">
                <span>ParkWise AI</span>
                <span className="text-[10px] bg-white border border-slate-900 text-slate-900 px-1.5 py-0.5 font-mono font-bold shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                  Gemini 3.6
                </span>
              </h3>
              <p className="text-[11px] text-slate-900 font-bold">
                {language === 'hi' ? 'स्मार्ट पार्किंग गाइड' : 'Smart Parking Assistant'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 bg-white hover:bg-slate-100 text-slate-900 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message Log */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs bg-slate-50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start space-x-2 ${
                m.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.sender === 'ai' && (
                <div className="w-7 h-7 bg-yellow-400 text-slate-900 border-2 border-slate-900 flex items-center justify-center shrink-0 mt-0.5 font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] p-3 border-2 border-slate-900 whitespace-pre-wrap leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-green-400 text-slate-900 font-bold shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                    : 'bg-white text-slate-900 font-bold shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                }`}
              >
                {m.text}
              </div>

              {m.sender === 'user' && (
                <div className="w-7 h-7 bg-green-400 text-slate-900 border-2 border-slate-900 flex items-center justify-center shrink-0 mt-0.5 font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center space-x-2 text-slate-900 text-xs font-black italic">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{language === 'hi' ? 'ParkWise AI विचार कर रहा है...' : 'ParkWise AI is thinking...'}</span>
            </div>
          )}
        </div>

        {/* Suggested Prompts */}
        <div className="px-4 py-2 bg-yellow-100 border-t-2 border-slate-900">
          <span className="text-[10px] text-slate-900 font-black uppercase block mb-1">
            {language === 'hi' ? 'त्वरित सवाल' : 'Suggested Questions:'}
          </span>
          <div className="flex flex-col gap-1.5">
            {suggestedPrompts.map((sp, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(sp)}
                className="text-left text-[11px] p-1.5 bg-white hover:bg-slate-100 text-slate-900 font-bold border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] truncate transition-all active:translate-x-[1px] active:translate-y-[1px]"
              >
                💬 {sp}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-white border-t-4 border-slate-900 flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder={
              language === 'hi' ? 'पार्किंग संबंधी सवाल पूछें...' : 'Ask parking query...'
            }
            className="flex-1 px-3 py-2 bg-slate-100 border-2 border-slate-900 text-slate-900 font-bold text-xs shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
          />
          <button
            type="submit"
            disabled={!inputPrompt.trim() || isLoading}
            className="p-2 bg-yellow-400 hover:bg-yellow-300 disabled:bg-slate-300 text-slate-900 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all active:translate-x-[1px] active:translate-y-[1px]"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
