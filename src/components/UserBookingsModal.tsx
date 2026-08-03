import React, { useState } from 'react';
import { Booking, UserStats, ParkingSpot, Language } from '../types';
import { X, Ticket, Award, QrCode, Phone, Navigation, DollarSign, Home, CheckCircle2, ChevronDown, ChevronUp, Camera, ShieldCheck, Bell, Star, MessageSquare } from 'lucide-react';
import { QRCodeDisplay } from './QRCodeDisplay';
import { trigger15MinBookingAlert, requestBrowserNotificationPermission } from '../utils/notifications';

interface UserBookingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: Booking[];
  userStats: UserStats;
  hostedSpots: ParkingSpot[];
  language: Language;
  onOpenQRScanner?: () => void;
  onTriggerToast?: (msg: string) => void;
  onAddReview?: (bookingId: string, spotId: string, rating: number, comment: string) => void;
}

export const UserBookingsModal: React.FC<UserBookingsModalProps> = ({
  isOpen,
  onClose,
  bookings,
  userStats,
  hostedSpots,
  language,
  onOpenQRScanner,
  onTriggerToast,
  onAddReview,
}) => {
  const [expandedQrId, setExpandedQrId] = useState<string | null>(null);
  const [reviewingBookingId, setReviewingBookingId] = useState<string | null>(null);
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState<string>('');

  if (!isOpen) return null;

  const handleTestAlert = async (booking: Booking) => {
    await requestBrowserNotificationPermission();
    trigger15MinBookingAlert(booking, language, (msg) => {
      if (onTriggerToast) onTriggerToast(msg);
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        id="user-bookings-modal"
        className="relative w-full max-w-2xl bg-white border-4 border-slate-900 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] overflow-hidden my-auto max-h-[90vh] flex flex-col text-slate-900"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-yellow-400 border-b-4 border-slate-900 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-slate-900 text-yellow-400 border-2 border-slate-900 flex items-center justify-center font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase text-slate-900">
                {language === 'hi' ? 'मेरा डैशबोर्ड व बुकिंग्स' : 'My Dashboard & Reservations'}
              </h2>
              <p className="text-xs text-slate-900 font-bold">
                {language === 'hi'
                  ? 'आपकी बुकिंग्स, Karma Points और Host कमाई'
                  : 'Track your active passes, Karma level & host earnings'}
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

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-900 bg-slate-50">
          
          {/* User Stats Card Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-yellow-200 p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
              <span className="text-[11px] text-slate-900 font-black uppercase block">Karma Score</span>
              <span className="text-2xl font-black text-slate-900">{userStats.karmaPoints}</span>
              <span className="text-[10px] text-slate-800 font-bold block mt-0.5">⭐ Champion</span>
            </div>

            <div className="bg-green-200 p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
              <span className="text-[11px] text-slate-900 font-black uppercase block">Reports</span>
              <span className="text-2xl font-black text-slate-900">{userStats.reportsSubmitted}</span>
              <span className="text-[10px] text-slate-800 font-bold block mt-0.5">Crowd Updates</span>
            </div>

            <div className="bg-blue-200 p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
              <span className="text-[11px] text-slate-900 font-black uppercase block">Spots Hosted</span>
              <span className="text-2xl font-black text-slate-900">{hostedSpots.length}</span>
              <span className="text-[10px] text-slate-800 font-bold block mt-0.5">Driveways</span>
            </div>

            <div className="bg-orange-200 p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
              <span className="text-[11px] text-slate-900 font-black uppercase block">Earnings</span>
              <span className="text-2xl font-black text-slate-900">₹{userStats.totalEarnings}</span>
              <span className="text-[10px] text-slate-800 font-bold block mt-0.5">Host Revenue</span>
            </div>
          </div>

          {/* Active Reservations Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center space-x-2">
              <Ticket className="w-4 h-4 text-green-600" />
              <span>{language === 'hi' ? 'आपकी एक्टिव बुकिंग्स' : 'Active Parking Passes'}</span>
            </h3>

            {bookings.length === 0 ? (
              <div className="bg-white p-6 border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] text-center space-y-2">
                <Ticket className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs font-bold text-slate-600">
                  {language === 'hi'
                    ? 'अभी आपकी कोई एक्टिव पार्किंग बुकिंग नहीं है।'
                    : 'You have no active parking reservations.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white p-4 border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-base font-black uppercase text-slate-900">{b.spotTitle}</h4>
                        <p className="text-xs font-bold text-slate-600 mt-0.5">{b.spotAddress}</p>
                      </div>

                      <span className="px-2.5 py-1 text-xs font-black bg-green-400 text-slate-900 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                        ACTIVE PASS
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-yellow-50 p-2.5 border-2 border-slate-900 text-xs font-mono font-bold">
                      <div>
                        <span className="text-slate-600 uppercase block text-[10px]">VEHICLE</span>
                        <span className="text-slate-900 font-black">{b.vehicleNumber}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 uppercase block text-[10px]">DURATION</span>
                        <span className="text-slate-900 font-black">{b.durationHours} Hours</span>
                      </div>
                      <div>
                        <span className="text-slate-600 uppercase block text-[10px]">TOTAL FARE</span>
                        <span className="text-green-700 font-black">₹{b.totalAmount}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 uppercase block text-[10px]">PASS CODE</span>
                        <span className="text-slate-900 font-black text-[10px] truncate">{b.id}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-slate-200">
                      <div className="flex items-center space-x-2">
                        <button
                          id={`btn-toggle-qr-${b.id}`}
                          onClick={() => setExpandedQrId(expandedQrId === b.id ? null : b.id)}
                          className="px-3 py-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-900 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-black flex items-center space-x-1.5 transition-all"
                        >
                          <QrCode className="w-4 h-4 text-slate-900" />
                          <span>
                            {expandedQrId === b.id
                              ? (language === 'hi' ? 'QR छिपाएं' : 'Hide QR Pass')
                              : (language === 'hi' ? 'QR कोड देखें' : 'Show QR Pass')}
                          </span>
                          {expandedQrId === b.id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          id={`btn-test-alert-${b.id}`}
                          onClick={() => handleTestAlert(b)}
                          className="px-2.5 py-1.5 bg-amber-300 hover:bg-amber-200 text-slate-900 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-black flex items-center space-x-1 transition-all"
                          title="Test 15-min arrival notification & chime alert"
                        >
                          <Bell className="w-3.5 h-3.5 text-slate-900" />
                          <span>{language === 'hi' ? '15-मि. अलार्म टेस्ट' : 'Test 15m Alert'}</span>
                        </button>

                        {!b.hasReviewed ? (
                          <button
                            id={`btn-rate-host-${b.id}`}
                            onClick={() => {
                              if (reviewingBookingId === b.id) {
                                setReviewingBookingId(null);
                              } else {
                                setReviewingBookingId(b.id);
                                setSelectedRating(5);
                                setReviewComment('');
                              }
                            }}
                            className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-black text-xs flex items-center space-x-1 transition-all"
                          >
                            <Star className="w-3.5 h-3.5 text-slate-900 fill-slate-900" />
                            <span>{language === 'hi' ? 'होस्ट को रेट करें' : 'Rate Host'}</span>
                          </button>
                        ) : (
                          <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border-2 border-amber-400 font-bold text-[11px] flex items-center space-x-1">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                            <span>{b.review?.rating || 5}★ Reviewed</span>
                          </span>
                        )}
                      </div>

                      {b.hostPhone && (
                        <a
                          href={`tel:${b.hostPhone}`}
                          className="px-3 py-1.5 bg-green-400 hover:bg-green-300 text-slate-900 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-black flex items-center space-x-1"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Call Host</span>
                        </a>
                      )}
                    </div>

                    {/* Review Display or Form */}
                    {b.hasReviewed && b.review && (
                      <div className="mt-2 bg-amber-50 border-2 border-amber-300 p-2.5 rounded-lg flex items-start space-x-2 text-xs">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-slate-900">
                              {language === 'hi' ? 'आपकी समीक्षा:' : 'Your Review:'} {b.review.rating} ★
                            </span>
                            <span className="text-[10px] font-bold text-amber-800 uppercase">Verified Driver</span>
                          </div>
                          {b.review.comment && (
                            <p className="text-slate-800 italic mt-0.5 font-medium">"{b.review.comment}"</p>
                          )}
                        </div>
                      </div>
                    )}

                    {reviewingBookingId === b.id && (
                      <div className="mt-2.5 p-3.5 bg-amber-50 border-2 border-slate-900 rounded-lg shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] space-y-3 animate-fade-in">
                        <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                          <h4 className="text-xs font-black uppercase text-slate-900 flex items-center space-x-1.5">
                            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                            <span>{language === 'hi' ? 'होस्ट और पार्किंग अनुभव को रेट करें' : 'Rate Host & Spot Experience'}</span>
                          </h4>
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-200 px-2 py-0.5 border border-slate-900">
                            +15 Karma
                          </span>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-black text-slate-800 uppercase">
                            {language === 'hi' ? 'स्टार रेटिंग चुनें' : 'Star Rating'}
                          </label>
                          <div className="flex items-center space-x-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setSelectedRating(star)}
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(0)}
                                className="p-1 focus:outline-none transition-transform hover:scale-125 active:scale-95"
                              >
                                <Star
                                  className={`w-6 h-6 ${
                                    star <= (hoverRating || selectedRating)
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-slate-300 fill-slate-100'
                                  }`}
                                />
                              </button>
                            ))}
                            <span className="ml-2 text-xs font-black text-slate-800">
                              {selectedRating === 5 && 'Outstanding 5★'}
                              {selectedRating === 4 && 'Very Good 4★'}
                              {selectedRating === 3 && 'Average 3★'}
                              {selectedRating === 2 && 'Fair 2★'}
                              {selectedRating === 1 && 'Poor 1★'}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-black text-slate-800 uppercase">
                            {language === 'hi' ? 'संक्षिप्त समीक्षा' : 'Short Review / Feedback'}
                          </label>
                          <textarea
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder={
                              language === 'hi'
                                ? 'जैसे: शर्मा जी बहुत विनम्र थे, पार्किंग सुरक्षित और ढकी हुई थी...'
                                : 'e.g. Very safe gated yard, host was friendly and guided parking easily...'
                            }
                            rows={2}
                            className="w-full p-2 text-xs font-medium border-2 border-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                          />
                        </div>

                        <div className="flex items-center justify-end space-x-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setReviewingBookingId(null)}
                            className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs border border-slate-900"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (onAddReview) {
                                onAddReview(b.id, b.spotId, selectedRating, reviewComment.trim());
                              }
                              setReviewingBookingId(null);
                              setReviewComment('');
                            }}
                            className="px-4 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-slate-900 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-black text-xs uppercase flex items-center space-x-1 active:translate-x-[1px] active:translate-y-[1px]"
                          >
                            <Star className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
                            <span>{language === 'hi' ? 'रिव्यू सबमिट करें (+15 कर्म)' : 'Submit Review (+15 Karma)'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Expandable Scannable QR Code Pass */}
                    {expandedQrId === b.id && (
                      <div className="pt-2 border-t-2 border-slate-900 bg-slate-100 p-4 rounded-lg animate-fade-in flex flex-col items-center">
                        <QRCodeDisplay booking={b} language={language} size={150} showActions={true} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Hosted Private Spots Section & QR Scanner Launcher */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center space-x-2">
                <Home className="w-4 h-4 text-yellow-600" />
                <span>{language === 'hi' ? 'आपकी लिस्ट की हुई प्राइवेट पार्किंग्स' : 'My Hosted Private Spots'}</span>
              </h3>

              {onOpenQRScanner && (
                <button
                  id="btn-open-qr-verifier-from-dashboard"
                  onClick={onOpenQRScanner}
                  className="px-3 py-1 bg-emerald-400 hover:bg-emerald-300 text-slate-900 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] font-black text-xs uppercase flex items-center space-x-1 transition-all"
                  title="Verify arriving guest QR passes"
                >
                  <Camera className="w-3.5 h-3.5 text-slate-900" />
                  <span>{language === 'hi' ? 'स्कैन / वेरिफिकेशन' : 'Verify Driver QR'}</span>
                </button>
              )}
            </div>

            {hostedSpots.length === 0 ? (
              <div className="bg-white p-4 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] text-center">
                <p className="text-xs font-bold text-slate-600">
                  {language === 'hi'
                    ? 'आपने अभी कोई प्राइवेट पार्किंग किराये पर नहीं दी है।'
                    : 'You have not listed any private parking spot yet.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {hostedSpots.map((spot) => (
                  <div key={spot.id} className="bg-white p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-black text-slate-900 block">{spot.title}</span>
                      <span className="text-slate-600 font-bold">{spot.address}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-green-700 font-black block">₹{spot.pricePerHour}/hr</span>
                      <span className="text-slate-900 font-black text-[10px] bg-green-300 border border-slate-900 px-1">Live on Map</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
