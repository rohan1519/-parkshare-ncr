import React from 'react';
import { ParkingSquare, PlusCircle, Bot, Award, Globe, Ticket, Navigation, ShieldCheck, QrCode, Wallet } from 'lucide-react';
import { Language, UserStats } from '../types';

interface NavbarProps {
  language: Language;
  onLanguageToggle: () => void;
  selectedCity: string;
  onCitySelect: (city: string) => void;
  onOpenHostModal: () => void;
  onOpenAIDrawer: () => void;
  onOpenUserBookings: () => void;
  onOpenQRScanner?: () => void;
  onOpenWallet?: () => void;
  walletBalance?: number;
  userStats: UserStats;
}

export const Navbar: React.FC<NavbarProps> = ({
  language,
  onLanguageToggle,
  selectedCity,
  onCitySelect,
  onOpenHostModal,
  onOpenAIDrawer,
  onOpenUserBookings,
  onOpenQRScanner,
  onOpenWallet,
  walletBalance = 500,
  userStats,
}) => {
  const cities = [
    { id: 'ALL', nameEn: 'All NCR', nameHi: 'पूरा NCR' },
    { id: 'Ghaziabad', nameEn: 'Ghaziabad', nameHi: 'गाज़ियाबाद' },
    { id: 'Delhi', nameEn: 'Delhi', nameHi: 'दिल्ली' },
    { id: 'Noida', nameEn: 'Noida', nameHi: 'नोएडा' },
    { id: 'Gurgaon', nameEn: 'Gurgaon', nameHi: 'गुड़गांव' },
  ];

  return (
    <header id="app-navbar" className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Brand Logo & Tagline */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400/30">
                <ParkingSquare className="w-6 h-6 text-slate-950 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl font-extrabold tracking-tight text-white font-display">
                    ParkShare <span className="text-emerald-400">NCR</span>
                  </h1>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
                    Live Crowd Radar
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {language === 'hi'
                    ? 'क्राउड-सोर्स्ड पार्किंग फाइंडर व प्राइवेट स्पेस रेंटल'
                    : 'Crowdsourced Parking & Private Spot Rentals'}
                </p>
              </div>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center space-x-2 md:hidden">
              <button
                id="btn-lang-toggle-mobile"
                onClick={onLanguageToggle}
                className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold flex items-center space-x-1"
                title="Toggle Language"
              >
                <Globe className="w-4 h-4 text-emerald-400" />
                <span>{language === 'hi' ? 'EN' : 'हिं'}</span>
              </button>
            </div>
          </div>

          {/* City Selector Pills */}
          <div className="flex items-center overflow-x-auto pb-1 md:pb-0 scrollbar-none gap-1.5">
            {cities.map((city) => {
              const isActive = selectedCity === city.id;
              return (
                <button
                  key={city.id}
                  id={`btn-city-${city.id.toLowerCase()}`}
                  onClick={() => onCitySelect(city.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1 ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60'
                  }`}
                >
                  <Navigation className={`w-3 h-3 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span>{language === 'hi' ? city.nameHi : city.nameEn}</span>
                </button>
              );
            })}
          </div>

          {/* Action Bar & Stats */}
          <div className="flex items-center justify-between md:justify-end space-x-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
            
            {/* Wallet Balance Badge */}
            <button
              id="user-wallet-badge"
              type="button"
              onClick={onOpenWallet}
              className="bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-xs text-emerald-300 font-bold flex items-center space-x-1.5 transition-all shadow-sm active:scale-95"
              title="ParkShare Wallet - Load money or view payment history"
            >
              <Wallet className="w-4 h-4 text-emerald-400" />
              <span>₹{walletBalance.toFixed(0)}</span>
            </button>

            {/* Karma Badge */}
            <div
              id="user-karma-badge"
              onClick={onOpenUserBookings}
              className="cursor-pointer bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-3 py-1.5 rounded-lg text-xs text-amber-300 font-semibold flex items-center space-x-1.5 transition-all"
              title="Click to view your Karma history and bookings"
            >
              <Award className="w-4 h-4 text-amber-400 animate-bounce" />
              <span>{userStats.karmaPoints} Karma</span>
            </div>

            {/* Host Private Spot Button (Main Highlighted CTA) */}
            <button
              id="btn-open-host-modal"
              onClick={onOpenHostModal}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-lg shadow-orange-500/20 flex items-center space-x-1.5 transition-all transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>
                {language === 'hi' ? 'किराये पर दें (Host Spot)' : 'Rent Out My Spot'}
              </span>
            </button>

            {/* AI Assistant Button */}
            <button
              id="btn-open-ai-drawer"
              onClick={onOpenAIDrawer}
              className="px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 font-semibold text-xs flex items-center space-x-1.5 transition-all"
              title="ParkWise AI Assistant"
            >
              <Bot className="w-4 h-4 text-indigo-400" />
              <span className="hidden lg:inline">{language === 'hi' ? 'ParkWise AI' : 'ParkWise AI'}</span>
            </button>

            {/* My Bookings */}
            <button
              id="btn-open-my-bookings"
              onClick={onOpenUserBookings}
              className="p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition-all"
              title="My Bookings & Earnings"
            >
              <Ticket className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">{language === 'hi' ? 'मेरी बुकिंग्स' : 'My Bookings'}</span>
            </button>

            {/* Scan / Verify QR Pass Button for Owners & Guards */}
            {onOpenQRScanner && (
              <button
                id="btn-open-qr-scanner-nav"
                onClick={onOpenQRScanner}
                className="p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center space-x-1.5 transition-all"
                title="Verify guest arrival QR code"
              >
                <QrCode className="w-4 h-4 text-slate-950" />
                <span className="hidden lg:inline">{language === 'hi' ? 'QR स्कैन' : 'Scan QR'}</span>
              </button>
            )}

            {/* Desktop Lang Toggle */}
            <button
              id="btn-lang-toggle-desktop"
              onClick={onLanguageToggle}
              className="hidden md:flex p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold items-center space-x-1"
              title="Switch Language (Hindi / English)"
            >
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>{language === 'hi' ? 'English' : 'हिंदी'}</span>
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};
