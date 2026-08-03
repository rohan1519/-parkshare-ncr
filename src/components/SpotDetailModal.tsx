import React, { useState } from 'react';
import { ParkingSpot, Language, VehicleCategory, Booking } from '../types';
import { X, MapPin, ShieldCheck, Phone, Zap, Navigation, Clock, CheckCircle2, QrCode, MessageSquare, Radio, Sparkles, CreditCard, ExternalLink, ThumbsUp, Bell, Star } from 'lucide-react';
import confetti from 'canvas-confetti';
import { QRCodeDisplay } from './QRCodeDisplay';
import { requestBrowserNotificationPermission } from '../utils/notifications';

interface SpotDetailModalProps {
  spot: ParkingSpot | null;
  language: Language;
  walletBalance?: number;
  onClose: () => void;
  onBookSpot: (booking: Booking) => void;
  onOpenReportModal: (spot: ParkingSpot) => void;
  onOpenPaymentCheckout?: (bookingDetails: {
    spot: ParkingSpot;
    totalAmount: number;
    durationHours: number;
    vehicleNumber: string;
    vehicleType: string;
    startTime: string;
  }) => void;
}

export const SpotDetailModal: React.FC<SpotDetailModalProps> = ({
  spot,
  language,
  walletBalance = 500,
  onClose,
  onBookSpot,
  onOpenReportModal,
  onOpenPaymentCheckout,
}) => {
  if (!spot) return null;

  const [vehicleNumber, setVehicleNumber] = useState('UP14 EX 2026');
  const [vehicleType, setVehicleType] = useState<VehicleCategory>('hatchback');
  const [durationHours, setDurationHours] = useState(2);
  const [arrivalTimeOffsetMinutes, setArrivalTimeOffsetMinutes] = useState(15);
  const [enablePreAlert, setEnablePreAlert] = useState(true);
  const [paymentMode, setPaymentMode] = useState<'wallet' | 'upi' | 'cash'>('wallet');
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const totalPrice = spot.pricePerHour * durationHours;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) return;

    if (enablePreAlert) {
      await requestBrowserNotificationPermission();
    }

    const calculatedStartTime = new Date(Date.now() + arrivalTimeOffsetMinutes * 60 * 1000).toISOString();

    if (onOpenPaymentCheckout) {
      onOpenPaymentCheckout({
        spot,
        totalAmount: totalPrice,
        durationHours,
        vehicleNumber: vehicleNumber.toUpperCase(),
        vehicleType,
        startTime: calculatedStartTime,
      });
      return;
    }

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      spotId: spot.id,
      spotTitle: language === 'hi' && spot.titleHi ? spot.titleHi : spot.title,
      spotAddress: spot.address,
      vehicleNumber: vehicleNumber.toUpperCase(),
      vehicleType,
      startTime: calculatedStartTime,
      durationHours,
      totalAmount: totalPrice,
      status: 'active',
      qrCode: `PARKSHARE-TICKET-${spot.id}-${Date.now()}`,
      hostPhone: spot.hostInfo?.phone,
    };

    // Confetti burst
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
    });

    setConfirmedBooking(newBooking);
    setIsConfirmed(true);
    onBookSpot(newBooking);
  };

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${spot.coordinates.lat},${spot.coordinates.lng}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        id="spot-detail-modal"
        className="relative w-full max-w-2xl bg-white border-4 border-slate-900 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] overflow-hidden my-auto max-h-[92vh] flex flex-col text-slate-900"
      >
        {/* Modal Header */}
        <div className="relative h-48 sm:h-56 bg-slate-900 w-full shrink-0 border-b-4 border-slate-900">
          <img
            src={spot.images[0] || 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'}
            alt={spot.title}
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>

          {/* Close Button */}
          <button
            id="btn-close-spot-modal"
            onClick={onClose}
            className="absolute top-3 right-3 p-2 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-black border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badges on Banner */}
          <div className="absolute top-3 left-3 flex items-center space-x-2">
            {spot.spotType === 'private_host' && (
              <span className="px-3 py-1 border-2 border-slate-900 text-xs font-black uppercase bg-yellow-400 text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
                🏠 {language === 'hi' ? 'प्राइवेट होस्ट पार्किंग' : 'Private Host Driveway'}
              </span>
            )}
            {spot.spotType === 'public_paid' && (
              <span className="px-3 py-1 border-2 border-slate-900 text-xs font-black uppercase bg-blue-600 text-white shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
                🅿️ {language === 'hi' ? 'सरकारी/पब्लिक पार्किंग' : 'Public Municipal Parking'}
              </span>
            )}
            {spot.spotType === 'crowdsourced_free' && (
              <span className="px-3 py-1 border-2 border-slate-900 text-xs font-black uppercase bg-green-400 text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
                🟢 {language === 'hi' ? 'फ्री स्ट्रीट पार्किंग' : 'Free Street Parking'}
              </span>
            )}
          </div>

          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
              {language === 'hi' && spot.titleHi ? spot.titleHi : spot.title}
            </h2>
            <p className="text-xs sm:text-sm text-yellow-300 font-bold flex items-center mt-1">
              <MapPin className="w-4 h-4 text-yellow-400 mr-1 shrink-0" />
              <span>{spot.address}</span>
            </p>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-900 bg-slate-50">
          
          {!isConfirmed ? (
            <>
              {/* Quick Info Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] text-center">
                  <span className="text-[11px] text-slate-600 font-bold uppercase block">{language === 'hi' ? 'प्रति घंटा शुल्क' : 'Rate / Hour'}</span>
                  <span className="text-lg font-black text-green-600">
                    {spot.pricePerHour === 0 ? 'FREE' : `₹${spot.pricePerHour}`}
                  </span>
                </div>
                <div className="bg-white p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] text-center">
                  <span className="text-[11px] text-slate-600 font-bold uppercase block">{language === 'hi' ? 'खाली स्थान' : 'Vacant Slots'}</span>
                  <span className="text-lg font-black text-slate-900">
                    {spot.vacantSpots} / {spot.totalSpots}
                  </span>
                </div>
                <div className="bg-white p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] text-center">
                  <span className="text-[11px] text-slate-600 font-bold uppercase block">{language === 'hi' ? 'समय सीमा' : 'Timing'}</span>
                  <span className="text-xs font-black text-slate-900 mt-1 block truncate">
                    {spot.operatingHours || '24/7 Open'}
                  </span>
                </div>
                <div className="bg-white p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] text-center">
                  <span className="text-[11px] text-slate-600 font-bold uppercase block">{language === 'hi' ? 'रेटिंग' : 'User Rating'}</span>
                  <span className="text-sm font-black text-slate-900 flex items-center justify-center mt-1">
                    ⭐ {spot.rating} ({spot.verifiedCount})
                  </span>
                </div>
              </div>

              {/* Navigation & Host Info */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
                <div className="flex items-center space-x-3">
                  {spot.hostInfo ? (
                    <>
                      <div className="w-10 h-10 bg-yellow-400 text-slate-900 flex items-center justify-center font-black text-base border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                        {spot.hostInfo.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-sm font-black text-slate-900">{spot.hostInfo.name}</span>
                          <ShieldCheck className="w-4 h-4 text-green-600" />
                          <span className="text-[10px] bg-green-200 text-slate-900 border border-slate-900 px-1.5 py-0.5 font-black uppercase">
                            {language === 'hi' ? 'सत्यापित होस्ट' : 'Verified Host'}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-600">House No. {spot.hostInfo.houseNumber}</p>
                      </div>
                    </>
                  ) : (
                    <div>
                      <span className="text-sm font-black text-slate-900">
                        {language === 'hi' ? 'पब्लिक / कम्यूनिटी पार्किंग' : 'Public / Community Managed'}
                      </span>
                      <p className="text-xs font-bold text-slate-600">{spot.locality}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <a
                    id="btn-get-directions"
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] flex items-center justify-center space-x-1.5 transition-all active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>{language === 'hi' ? 'दिशाएं प्राप्त करें (Google Maps)' : 'Get Directions'}</span>
                    <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
                  </a>

                  {spot.hostInfo?.phone && (
                    <a
                      href={`tel:${spot.hostInfo.phone}`}
                      className="px-3.5 py-2 bg-green-400 hover:bg-green-300 text-slate-900 font-black text-xs border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] flex items-center justify-center space-x-1 transition-all"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{language === 'hi' ? 'कॉल करें' : 'Call Host'}</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Description & Amenities */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  {language === 'hi' ? 'पार्किंग विवरण व सुविधाएं' : 'Description & Amenities'}
                </h4>
                <p className="text-sm text-slate-800 font-medium leading-relaxed bg-white p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
                  {language === 'hi' && spot.descriptionHi ? spot.descriptionHi : spot.description}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {spot.amenities.includes('cctv') && (
                    <span className="px-2.5 py-1 bg-yellow-200 text-xs text-slate-900 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      📹 CCTV Camera
                    </span>
                  )}
                  {spot.amenities.includes('covered_shade') && (
                    <span className="px-2.5 py-1 bg-slate-200 text-xs text-slate-900 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      ☂️ Covered Shade
                    </span>
                  )}
                  {spot.amenities.includes('gated') && (
                    <span className="px-2.5 py-1 bg-slate-200 text-xs text-slate-900 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      🚪 Gated Security
                    </span>
                  )}
                  {spot.amenities.includes('ev_charger') && (
                    <span className="px-2.5 py-1 bg-green-300 text-xs text-slate-900 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      ⚡ EV Charging
                    </span>
                  )}
                  {spot.amenities.includes('24_7_access') && (
                    <span className="px-2.5 py-1 bg-slate-200 text-xs text-slate-900 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      🕒 24x7 Entry
                    </span>
                  )}
                </div>
              </div>

              {/* Driver Reviews & Host Rating Section */}
              <div className="space-y-2 pt-2 border-t-2 border-slate-900">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                    <span>{language === 'hi' ? 'होस्ट रेटिंग व समीक्षाएं' : 'Host Rating & Driver Reviews'}</span>
                  </h4>
                  <div className="flex items-center space-x-1 font-black text-xs text-slate-900 bg-amber-300 px-2.5 py-1 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
                    <span className="text-sm">{spot.rating ? spot.rating.toFixed(1) : '5.0'}</span>
                    <span className="text-[11px] font-bold text-slate-800">
                      ({spot.reviewsCount || spot.reviews?.length || (spot.spotType === 'private_host' ? 18 : 6)})
                    </span>
                  </div>
                </div>

                {spot.reviews && spot.reviews.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {spot.reviews.map((rev) => (
                      <div key={rev.id} className="p-3 bg-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-slate-900">{rev.reviewerName}</span>
                          <div className="flex items-center space-x-0.5 text-amber-500 font-bold">
                            {[...Array(rev.rating)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-500" />
                            ))}
                          </div>
                        </div>
                        {rev.comment && (
                          <p className="text-slate-800 font-medium italic">"{rev.comment}"</p>
                        )}
                        <span className="text-[10px] text-slate-500 block text-right font-mono">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 bg-amber-50 border-2 border-slate-900 text-center text-xs font-bold text-slate-700">
                    ⭐ {language === 'hi' ? 'पहली समीक्षा लिखकर +15 कर्म अंक अर्जित करें!' : 'No custom reviews yet. Book this spot and leave a 5-star review to earn +15 Karma!'}
                  </div>
                )}
              </div>

              {/* Reservation Booking Form */}
              <form onSubmit={handleBookingSubmit} className="bg-yellow-100 p-4 sm:p-5 border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] space-y-4">
                <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
                  <h3 className="text-base font-black uppercase text-slate-900 flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-yellow-600" />
                    <span>{language === 'hi' ? 'तुरंत पार्किंग रिज़र्व करें' : 'Reserve Spot Now'}</span>
                  </h3>
                  <span className="text-xs text-slate-900 font-black bg-yellow-400 px-2 py-0.5 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                    Instant Pass
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Vehicle Number Input */}
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                      {language === 'hi' ? 'गाड़ी का नंबर (Vehicle No)' : 'Vehicle Number'}
                    </label>
                    <input
                      type="text"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      placeholder="e.g. UP14 EX 2026"
                      required
                      className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-mono font-bold text-sm uppercase shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
                    />
                  </div>

                  {/* Vehicle Type */}
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                      {language === 'hi' ? 'गाड़ी का प्रकार' : 'Vehicle Category'}
                    </label>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value as VehicleCategory)}
                      className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-bold text-sm shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
                    >
                      <option value="hatchback">🚘 Hatchback / Sedan (कार)</option>
                      <option value="suv">🚙 SUV / Heavy Vehicle</option>
                      <option value="2_wheeler">🛵 Two Wheeler (स्कूटर/बाईक)</option>
                      <option value="ev_charge">⚡ EV Electric Vehicle</option>
                    </select>
                  </div>
                </div>

                {/* Duration Picker */}
                <div>
                  <label className="block text-xs font-black uppercase text-slate-900 mb-1.5">
                    {language === 'hi' ? 'समय अवधि चुनें (Duration)' : 'Select Duration'}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 4, 8].map((hrs) => (
                      <button
                        key={hrs}
                        type="button"
                        onClick={() => setDurationHours(hrs)}
                        className={`py-2 text-xs font-black border-2 border-slate-900 transition-all ${
                          durationHours === hrs
                            ? 'bg-yellow-400 text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                            : 'bg-white text-slate-800 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-100'
                        }`}
                      >
                        {hrs} {hrs === 1 ? 'Hour' : 'Hours'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Arrival Start Time Picker & Pre-booking Reminder */}
                <div className="space-y-2 pt-2 border-t-2 border-slate-900">
                  <label className="block text-xs font-black uppercase text-slate-900 flex items-center justify-between">
                    <span>{language === 'hi' ? 'पहुंचने का समय (Estimated Arrival)' : 'Scheduled Start Time'}</span>
                    <span className="text-[10px] text-emerald-800 font-mono font-bold bg-emerald-200 px-1.5 py-0.5 border border-slate-900">
                      15-Min Pre-Alert
                    </span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { offset: 0, labelEn: '⚡ Now', labelHi: '⚡ अभी' },
                      { offset: 15, labelEn: '⏰ In 15 Mins', labelHi: '⏰ 15 मि. में' },
                      { offset: 30, labelEn: '🚘 In 30 Mins', labelHi: '🚘 30 मि. में' },
                      { offset: 60, labelEn: '🕒 In 1 Hour', labelHi: '🕒 1 घंटे में' },
                    ].map((opt) => (
                      <button
                        key={opt.offset}
                        type="button"
                        onClick={() => setArrivalTimeOffsetMinutes(opt.offset)}
                        className={`py-1.5 px-2 text-xs font-black border-2 border-slate-900 transition-all ${
                          arrivalTimeOffsetMinutes === opt.offset
                            ? 'bg-emerald-300 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                            : 'bg-white text-slate-800 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-100'
                        }`}
                      >
                        {language === 'hi' ? opt.labelHi : opt.labelEn}
                      </button>
                    ))}
                  </div>

                  {/* Notification Toggle Checkbox */}
                  <label className="flex items-center space-x-2 pt-1 text-xs font-bold text-slate-900 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={enablePreAlert}
                      onChange={(e) => {
                        setEnablePreAlert(e.target.checked);
                        if (e.target.checked) {
                          requestBrowserNotificationPermission();
                        }
                      }}
                      className="w-4 h-4 text-emerald-600 border-2 border-slate-900 rounded focus:ring-0"
                    />
                    <Bell className="w-3.5 h-3.5 text-amber-600" />
                    <span>
                      {language === 'hi'
                        ? '15 मिनट पहले नोटिफिकेशन व अलार्म अलर्ट प्राप्त करें'
                        : 'Notify me 15 mins before booking starts (Toast & Browser Alert)'}
                    </span>
                  </label>
                </div>

                {/* Payment Option */}
                <div className="space-y-2 pt-2 border-t-2 border-slate-900">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black uppercase text-slate-700 block">{language === 'hi' ? 'कुल भुगतान' : 'Total Payable'}</span>
                      <span className="text-xl font-black text-green-700">
                        {totalPrice === 0 ? 'FREE' : `₹${totalPrice}`}
                      </span>
                    </div>

                    <span className="text-xs font-mono font-bold text-slate-800 bg-emerald-200 px-2 py-1 border border-slate-900">
                      💳 Wallet Balance: ₹{walletBalance}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMode('wallet')}
                      className={`py-2 px-1 text-center text-xs font-black border-2 border-slate-900 transition-all ${
                        paymentMode === 'wallet'
                          ? 'bg-emerald-400 text-slate-950 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                          : 'bg-white text-slate-700 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]'
                      }`}
                    >
                      💳 Wallet Pay
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMode('upi')}
                      className={`py-2 px-1 text-center text-xs font-black border-2 border-slate-900 transition-all ${
                        paymentMode === 'upi'
                          ? 'bg-blue-400 text-slate-950 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                          : 'bg-white text-slate-700 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]'
                      }`}
                    >
                      📱 UPI / Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMode('cash')}
                      className={`py-2 px-1 text-center text-xs font-black border-2 border-slate-900 transition-all ${
                        paymentMode === 'cash'
                          ? 'bg-amber-400 text-slate-950 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                          : 'bg-white text-slate-700 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)]'
                      }`}
                    >
                      💵 Pay at Spot
                    </button>
                  </div>
                </div>

                {/* Submit Booking */}
                <button
                  type="submit"
                  disabled={spot.vacantSpots <= 0}
                  className="w-full py-3.5 bg-green-400 hover:bg-green-300 disabled:bg-slate-300 disabled:text-slate-500 text-slate-900 font-black text-sm uppercase border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center justify-center space-x-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  <CreditCard className="w-5 h-5" />
                  <span>
                    {spot.vacantSpots <= 0
                      ? language === 'hi' ? 'पार्किंग अभी फुल है' : 'Spot Currently Full'
                      : language === 'hi' ? `₹${totalPrice} भुगतान करें (Payment Gateway)` : `Proceed to Payment Gateway (₹${totalPrice})`}
                  </span>
                </button>
              </form>

              {/* Crowdsourced Updates Feed */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center space-x-1">
                    <Radio className="w-4 h-4 text-red-600" />
                    <span>{language === 'hi' ? 'लाइव ड्राइवर्स रिपोर्ट' : 'Live Community Reports'}</span>
                  </h4>

                  <button
                    onClick={() => {
                      onClose();
                      onOpenReportModal(spot);
                    }}
                    className="text-xs text-blue-700 hover:underline font-black uppercase"
                  >
                    + {language === 'hi' ? 'रिपोर्ट जमा करें (+15 Karma)' : 'Submit Status Report (+15 Karma)'}
                  </button>
                </div>

                {spot.reports.length === 0 ? (
                  <p className="text-xs text-slate-600 font-bold italic bg-white p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
                    {language === 'hi' ? 'अभी कोई क्राउड रिपोर्ट दर्ज नहीं है। पहली अपडेट दें!' : 'No crowd reports submitted yet. Be the first to report status!'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {spot.reports.map((report) => (
                      <div key={report.id} className="bg-white p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] text-xs flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-black text-slate-900">{report.reporterName}</span>
                            <span className={`px-2 py-0.5 border border-slate-900 text-[10px] font-black uppercase ${
                              report.status === 'empty' ? 'bg-green-300 text-slate-900' : 'bg-yellow-300 text-slate-900'
                            }`}>
                              {report.status === 'empty' ? '🟢 Vacant' : '🟡 Moderate'}
                            </span>
                          </div>
                          {report.notes && <p className="text-slate-800 font-bold mt-1">{report.notes}</p>}
                        </div>

                        <div className="flex items-center space-x-1 font-black text-slate-900">
                          <ThumbsUp className="w-3.5 h-3.5 text-green-600" />
                          <span>{report.upvotes}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Booking Receipt Confirmation View */
            <div className="py-6 text-center space-y-5 animate-fade-in text-slate-900">
              <div className="w-16 h-16 bg-green-400 text-slate-900 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-2xl font-black uppercase text-slate-900">
                  {language === 'hi' ? 'पार्किंग स्लॉट रिज़र्व हो गया!' : 'Parking Reserved Successfully!'}
                </h3>
                <p className="text-xs text-green-700 font-black uppercase mt-1">
                  {language === 'hi' ? 'पास आपके माय बुकिंग्स सेक्शन में सुरक्षित है' : 'Digital Pass generated & saved in My Bookings'}
                </p>
              </div>

              {/* QR Code Pass Box */}
              <div className="max-w-sm mx-auto bg-white p-5 border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] space-y-3">
                {confirmedBooking && (
                  <QRCodeDisplay booking={confirmedBooking} language={language} size={150} showActions={true} />
                )}

                <div className="text-left bg-slate-100 p-3 border-2 border-slate-900 space-y-1.5 text-xs font-bold">
                  <div className="flex justify-between">
                    <span className="text-slate-600 uppercase">Location:</span>
                    <span className="text-slate-900 font-black truncate max-w-[180px]">{confirmedBooking?.spotTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 uppercase">Vehicle:</span>
                    <span className="text-slate-900 font-mono font-black">{confirmedBooking?.vehicleNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 uppercase">Valid For:</span>
                    <span className="text-slate-900 font-black">{confirmedBooking?.durationHours} Hours</span>
                  </div>
                  <div className="flex justify-between border-t-2 border-slate-900 pt-1.5">
                    <span className="text-slate-600 uppercase">Total Fare:</span>
                    <span className="text-green-700 font-black">₹{confirmedBooking?.totalAmount} ({paymentMode.toUpperCase()})</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center space-x-3">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-2"
                >
                  <Navigation className="w-4 h-4" />
                  <span>{language === 'hi' ? 'नेविगेट शुरू करें' : 'Start Navigation'}</span>
                </a>

                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-black text-xs uppercase border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                >
                  {language === 'hi' ? 'बंद करें' : 'Done'}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
