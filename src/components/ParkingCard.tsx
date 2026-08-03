import React from 'react';
import { ParkingSpot, Language } from '../types';
import { MapPin, ShieldCheck, Zap, Clock, Users, ArrowRight, Radio, Car, Bike, Sparkles, Navigation, ExternalLink, Star, ShieldAlert, Video, Lock } from 'lucide-react';

interface ParkingCardProps {
  spot: ParkingSpot;
  language: Language;
  onSelectSpot: (spot: ParkingSpot) => void;
  onOpenReportModal: (spot: ParkingSpot) => void;
  isSelected?: boolean;
}

export const ParkingCard: React.FC<ParkingCardProps> = ({
  spot,
  language,
  onSelectSpot,
  onOpenReportModal,
  isSelected = false,
}) => {
  const isVacant = spot.vacantSpots > 0;
  const vacancyPercent = Math.min(100, Math.round((spot.vacantSpots / spot.totalSpots) * 100));
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${spot.coordinates.lat},${spot.coordinates.lng}`;

  // Check if spot has security features (CCTV, Guard, Gated, Security)
  const securityFeatureMatch = spot.features?.find(f =>
    /cctv|guard|security|gated|surveillance/i.test(f)
  );
  const hasSecurity = Boolean(securityFeatureMatch);

  // Determine indicator color based on percentage
  let statusColorClass = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  let meterBarClass = 'bg-emerald-500';
  if (vacancyPercent < 15) {
    statusColorClass = 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    meterBarClass = 'bg-rose-500';
  } else if (vacancyPercent < 40) {
    statusColorClass = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    meterBarClass = 'bg-amber-500';
  }

  // Relative time helper
  const getRelativeTime = (isoString: string) => {
    const diffMins = Math.max(1, Math.floor((Date.now() - new Date(isoString).getTime()) / 60000));
    if (diffMins < 60) {
      return language === 'hi' ? `${diffMins} मि. पहले अपडेट` : `Updated ${diffMins}m ago`;
    }
    const diffHours = Math.floor(diffMins / 60);
    return language === 'hi' ? `${diffHours} घंटे पहले` : `${diffHours}h ago`;
  };

  return (
    <div
      id={`spot-card-${spot.id}`}
      className={`group relative rounded-2xl bg-slate-900 border transition-all duration-200 overflow-hidden shadow-lg hover:shadow-2xl ${
        isSelected
          ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-slate-850'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Top Media / Thumbnail */}
      <div className="relative h-44 w-full bg-slate-800 overflow-hidden">
        <img
          src={spot.images[0] || 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'}
          alt={spot.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>

        {/* Spot Type Badge */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 max-w-[80%]">
          {spot.trafficRoute?.isOptimizedRoute && (
            <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-400 text-slate-950 shadow-lg flex items-center space-x-1 border-2 border-slate-900 animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
              <span>OPTIMIZED ROUTE</span>
            </span>
          )}

          {spot.spotType === 'private_host' && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-slate-950 shadow-md flex items-center space-x-1 border border-amber-300">
              <span>🏠</span>
              <span>{language === 'hi' ? 'प्राइवेट होस्ट' : 'Private Host'}</span>
            </span>
          )}
          {spot.spotType === 'public_paid' && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-600 text-white shadow-md flex items-center space-x-1 border border-blue-400">
              <span>🅿️</span>
              <span>{language === 'hi' ? 'पब्लिक पार्किंग' : 'Public Paid'}</span>
            </span>
          )}
          {spot.spotType === 'crowdsourced_free' && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-md flex items-center space-x-1 border border-emerald-400">
              <span>🟢</span>
              <span>{language === 'hi' ? 'फ्री स्ट्रीट पार्किंग' : 'Free Street'}</span>
            </span>
          )}

          {/* Security Badge Overlay */}
          {hasSecurity && (
            <span
              id={`security-badge-${spot.id}`}
              className="px-2.5 py-1 rounded-full text-xs font-black bg-cyan-400 text-slate-950 shadow-md border-2 border-slate-900 flex items-center space-x-1 font-mono uppercase"
              title={`Secured Location (${securityFeatureMatch})`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-950 fill-cyan-400 stroke-[2.5]" />
              <span>{language === 'hi' ? 'सुरक्षित (CCTV/गार्ड)' : 'SECURED'}</span>
            </span>
          )}

          {spot.hostInfo?.isVerifiedHost && (
            <span className="px-2 py-1 rounded-full text-[11px] font-bold bg-slate-900/90 text-emerald-400 border border-emerald-500/40 backdrop-blur-md flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified</span>
            </span>
          )}

          {/* 5-Star Rating Badge Overlay */}
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-slate-950 border border-amber-300 shadow-md flex items-center space-x-1">
            <Star className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
            <span>{spot.rating ? spot.rating.toFixed(1) : '5.0'}</span>
            <span className="text-[10px] font-normal text-slate-900">
              ({spot.reviewsCount || spot.reviews?.length || (spot.spotType === 'private_host' ? 18 : 6)})
            </span>
          </span>
        </div>

        {/* Price Tag Overlay */}
        <div className="absolute top-3 right-3">
          <div className="px-3 py-1 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 text-right shadow-lg">
            {spot.pricePerHour === 0 ? (
              <span className="text-emerald-400 font-extrabold text-sm">FREE</span>
            ) : (
              <div className="flex items-baseline space-x-0.5">
                <span className="text-lg font-extrabold text-white">₹{spot.pricePerHour}</span>
                <span className="text-[11px] text-slate-400 font-medium">/hr</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Title on Image */}
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-base font-bold text-white line-clamp-1 group-hover:text-emerald-300 transition-colors">
            {language === 'hi' && spot.titleHi ? spot.titleHi : spot.title}
          </h3>
          <p className="text-xs text-slate-300 flex items-center mt-0.5 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-rose-400 mr-1 shrink-0" />
            <span>{spot.locality}, {spot.city}</span>
          </p>
        </div>
      </div>

      {/* Card Content & Vacancy Indicator */}
      <div className="p-4 space-y-3">
        {/* Real-time Vacancy Status Bar */}
        <div className="space-y-1.5 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-1.5">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="text-slate-300 font-medium">
                {language === 'hi' ? 'खाली स्थान (Vacant):' : 'Available Spots:'}
              </span>
              <span className={`font-bold px-1.5 py-0.5 rounded text-xs border ${statusColorClass}`}>
                {spot.vacantSpots} / {spot.totalSpots} {language === 'hi' ? 'खाली' : 'free'}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 flex items-center">
              <Clock className="w-3 h-3 mr-0.5 text-slate-500" />
              {getRelativeTime(spot.lastUpdated)}
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${meterBarClass}`}
              style={{ width: `${vacancyPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Traffic Route & ETA Box (If Geolocation active) */}
        {spot.trafficRoute && (
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5 font-bold text-slate-200">
                <Navigation className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{spot.trafficRoute.distanceKm} km away</span>
                <span className="text-slate-500">•</span>
                <span className="text-emerald-400">{spot.trafficRoute.etaMinutes} mins ETA</span>
              </div>

              {spot.trafficRoute.trafficLevel === 'low' && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  🟢 Clear Traffic
                </span>
              )}
              {spot.trafficRoute.trafficLevel === 'moderate' && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  🟡 Moderate
                </span>
              )}
              {spot.trafficRoute.trafficLevel === 'heavy' && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  🔴 Heavy Slow
                </span>
              )}
            </div>

            <p className="text-[11px] text-slate-400 font-mono truncate">
              {spot.trafficRoute.routeSummary}
            </p>
          </div>
        )}

        {/* Vehicle Types Supported & Key Amenities */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
          <div className="flex items-center space-x-2">
            {spot.vehicleTypes.includes('2_wheeler') && (
              <span className="p-1 rounded bg-slate-800 text-slate-300 border border-slate-700/60" title="2-Wheeler Allowed">
                <Bike className="w-3.5 h-3.5" />
              </span>
            )}
            {spot.vehicleTypes.includes('hatchback') && (
              <span className="p-1 rounded bg-slate-800 text-slate-300 border border-slate-700/60" title="Car Allowed">
                <Car className="w-3.5 h-3.5" />
              </span>
            )}
            {spot.vehicleTypes.includes('ev_charge') && (
              <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center space-x-1 font-semibold" title="EV Charging Point">
                <Zap className="w-3 h-3 text-amber-400" />
                <span className="text-[10px]">EV</span>
              </span>
            )}
            {hasSecurity && (
              <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center space-x-1 font-semibold" title={`Secured: ${securityFeatureMatch}`}>
                <Video className="w-3 h-3 text-cyan-400" />
                <span className="text-[10px] uppercase">{securityFeatureMatch?.includes('CCTV') ? 'CCTV' : 'GUARD'}</span>
              </span>
            )}
          </div>

          <div className="flex items-center space-x-1 text-[11px] text-slate-400">
            <Users className="w-3 h-3 text-emerald-400" />
            <span>{spot.verifiedCount} {language === 'hi' ? 'पुष्टि' : 'verifications'}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="grid grid-cols-2 gap-2">
            {/* Quick Crowd Report Button */}
            <button
              id={`btn-report-${spot.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onOpenReportModal(spot);
              }}
              className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center justify-center space-x-1 transition-all"
              title="Report live vacancy status & earn Karma"
            >
              <Radio className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">{language === 'hi' ? 'अपडेट (+15)' : 'Update (+15)'}</span>
            </button>

            {/* Book / View Details Button */}
            <button
              id={`btn-view-${spot.id}`}
              onClick={() => onSelectSpot(spot)}
              className="py-2 px-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-1 shadow-md shadow-emerald-500/10 transition-all active:scale-95"
            >
              <span className="truncate">{language === 'hi' ? 'बुक करें' : 'Book / Details'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          {/* Get Directions Button */}
          <a
            id={`btn-directions-${spot.id}`}
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="w-full py-2 px-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md transition-all active:scale-95"
          >
            <Navigation className="w-3.5 h-3.5 shrink-0" />
            <span>{language === 'hi' ? 'नेविगेट (Google Maps)' : 'Get Directions'}</span>
            <ExternalLink className="w-3 h-3 ml-0.5 shrink-0" />
          </a>
        </div>

      </div>
    </div>
  );
};
