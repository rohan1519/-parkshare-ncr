import React, { useState, useEffect, useMemo } from 'react';
import {
  ParkingSpot,
  Booking,
  UserStats,
  UserWallet,
  WalletTransaction,
  Language,
  SpotType,
  VehicleCategory,
  CrowdReport,
} from './types';
import {
  getStoredSpots,
  saveSpots,
  getStoredBookings,
  saveBookings,
  getStoredUserStats,
  saveUserStats,
  getStoredWallet,
  saveWallet,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { ParkingMap } from './components/ParkingMap';
import { ParkingCard } from './components/ParkingCard';
import { SpotDetailModal } from './components/SpotDetailModal';
import { HostSpotModal } from './components/HostSpotModal';
import { ReportStatusModal } from './components/ReportStatusModal';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { UserBookingsModal } from './components/UserBookingsModal';
import { QRVerificationModal } from './components/QRVerificationModal';
import { PaymentWalletModal } from './components/PaymentWalletModal';
import { ToastNotification } from './components/ToastNotification';
import { checkUpcomingBookingReminders } from './utils/notifications';
import {
  requestUserGeolocation,
  optimizeSpotsWithGeolocation,
} from './utils/geoTraffic';
import {
  Search,
  Filter,
  Map as MapIcon,
  List,
  Sparkles,
  Zap,
  Radio,
  PlusCircle,
  AlertCircle,
  Layers,
  Building2,
  Home,
  ShieldCheck,
  Navigation,
} from 'lucide-react';

export default function App() {
  // State variables
  const [language, setLanguage] = useState<Language>('hi'); // Default Hindi / Hinglish for local user comfort
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    karmaPoints: 120,
    reportsSubmitted: 4,
    spotsListed: 0,
    totalEarnings: 0,
  });

  // Filter & Search states
  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [spotTypeFilter, setSpotTypeFilter] = useState<'ALL' | SpotType>('ALL');
  const [vehicleFilter, setVehicleFilter] = useState<'ALL' | VehicleCategory>('ALL');
  const [onlyVacantFilter, setOnlyVacantFilter] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(100);

  // Geolocation & Traffic Optimization state (Default Ghaziabad center)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>({
    lat: 28.6752,
    lng: 77.4382,
  });
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Wallet & Payment Gateway States
  const [wallet, setWallet] = useState<UserWallet>({
    balance: 500,
    transactions: [],
  });
  const [isWalletModalOpen, setIsWalletModalOpen] = useState<boolean>(false);
  const [walletModalMode, setWalletModalMode] = useState<'wallet_manage' | 'booking_checkout'>('wallet_manage');
  const [checkoutTarget, setCheckoutTarget] = useState<{
    spot: ParkingSpot;
    totalAmount: number;
    durationHours: number;
    vehicleNumber: string;
    vehicleType: string;
    startTime: string;
  } | undefined>(undefined);

  // Active view & modals
  const [mobileView, setMobileView] = useState<'map' | 'list'>('list');
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [reportingSpot, setReportingSpot] = useState<ParkingSpot | null>(null);
  const [isHostModalOpen, setIsHostModalOpen] = useState<boolean>(false);
  const [isAIDrawerOpen, setIsAIDrawerOpen] = useState<boolean>(false);
  const [isUserBookingsOpen, setIsUserBookingsOpen] = useState<boolean>(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load stored data on mount
  useEffect(() => {
    const loadedSpots = getStoredSpots();
    const loadedBookings = getStoredBookings();
    const loadedStats = getStoredUserStats();
    const loadedWallet = getStoredWallet();

    setSpots(loadedSpots);
    setBookings(loadedBookings);
    setUserStats(loadedStats);
    setWallet(loadedWallet);
  }, []);

  // Periodic check for upcoming booking reminders (15 mins before start time)
  useEffect(() => {
    if (bookings.length === 0) return;

    const runReminderCheck = () => {
      checkUpcomingBookingReminders(
        bookings,
        language,
        (msg) => setToastMessage(msg),
        (notifiedId) => {
          const updated = bookings.map((b) =>
            b.id === notifiedId ? { ...b, notified15Min: true } : b
          );
          updateBookingsState(updated);
        }
      );
    };

    runReminderCheck();
    const timer = setInterval(runReminderCheck, 10000);
    return () => clearInterval(timer);
  }, [bookings, language]);

  // Sync state changes to storage
  const updateSpotsState = (newSpots: ParkingSpot[]) => {
    setSpots(newSpots);
    saveSpots(newSpots);
  };

  const updateBookingsState = (newBookings: Booking[]) => {
    setBookings(newBookings);
    saveBookings(newBookings);
  };

  const updateUserStatsState = (newStats: UserStats) => {
    setUserStats(newStats);
    saveUserStats(newStats);
  };

  const updateWalletState = (newWallet: UserWallet) => {
    setWallet(newWallet);
    saveWallet(newWallet);
  };

  const handleLoadWallet = async (amount: number, method: 'upi' | 'card' | 'netbanking') => {
    const newTxn: WalletTransaction = {
      id: `txn-${Date.now()}`,
      type: 'credit',
      amount,
      description: `Wallet Recharge via ${method.toUpperCase()}`,
      timestamp: new Date().toISOString(),
      paymentMethod: method,
      status: 'success',
      referenceId: `TXN-PARK-${Math.floor(100000 + Math.random() * 900000)}`,
    };
    const updatedWallet: UserWallet = {
      balance: wallet.balance + amount,
      transactions: [newTxn, ...wallet.transactions],
    };
    updateWalletState(updatedWallet);
    setToastMessage(
      language === 'hi'
        ? `₹${amount} वॉलेट में सफलतापूर्वक जोड़े गए!`
        : `₹${amount} loaded into ParkShare Wallet!`
    );
  };

  const handleTriggerPaymentCheckout = (bookingDetails: {
    spot: ParkingSpot;
    totalAmount: number;
    durationHours: number;
    vehicleNumber: string;
    vehicleType: string;
    startTime: string;
  }) => {
    setCheckoutTarget(bookingDetails);
    setWalletModalMode('booking_checkout');
    setIsWalletModalOpen(true);
  };

  const handleConfirmBookingPayment = (
    paymentMethod: 'wallet' | 'upi' | 'card' | 'cash',
    txnId: string
  ) => {
    if (!checkoutTarget) return;

    // Create booking
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      spotId: checkoutTarget.spot.id,
      spotTitle: language === 'hi' && checkoutTarget.spot.titleHi ? checkoutTarget.spot.titleHi : checkoutTarget.spot.title,
      spotAddress: checkoutTarget.spot.address,
      vehicleNumber: checkoutTarget.vehicleNumber,
      vehicleType: checkoutTarget.vehicleType as VehicleCategory,
      startTime: checkoutTarget.startTime,
      durationHours: checkoutTarget.durationHours,
      totalAmount: checkoutTarget.totalAmount,
      status: 'active',
      qrCode: `PARKSHARE-TICKET-${checkoutTarget.spot.id}-${Date.now()}`,
      hostPhone: checkoutTarget.spot.hostInfo?.phone,
      paymentMethod,
      paymentTxnId: txnId,
    };

    // Update wallet balance if paid with wallet
    if (paymentMethod === 'wallet') {
      const debitTxn: WalletTransaction = {
        id: `txn-${Date.now()}`,
        type: 'debit',
        amount: checkoutTarget.totalAmount,
        description: `Booking Payment: ${checkoutTarget.spot.title}`,
        timestamp: new Date().toISOString(),
        paymentMethod: 'wallet_balance',
        status: 'success',
        referenceId: txnId,
        spotTitle: checkoutTarget.spot.title,
      };
      const updatedWallet: UserWallet = {
        balance: Math.max(0, wallet.balance - checkoutTarget.totalAmount),
        transactions: [debitTxn, ...wallet.transactions],
      };
      updateWalletState(updatedWallet);
    }

    // Update bookings state
    updateBookingsState([newBooking, ...bookings]);

    // Decrease vacant spots
    const updatedSpots = spots.map((s) => {
      if (s.id === checkoutTarget.spot.id) {
        return {
          ...s,
          vacantSpots: Math.max(0, s.vacantSpots - 1),
        };
      }
      return s;
    });
    updateSpotsState(updatedSpots);

    // Close spot detail modal & open toast
    setSelectedSpot(null);
    setToastMessage(
      language === 'hi'
        ? 'भुगतान सफल! पार्किंग स्लॉट रिज़र्व हो गया। पास देखें'
        : 'Payment successful! Reservation pass created in My Bookings'
    );
  };

  const handleDetectLocation = async () => {
    setIsLocating(true);
    try {
      const pos = await requestUserGeolocation();
      setUserLocation(pos);
      setToastMessage(
        language === 'hi'
          ? 'लाइव लोकेशन मिली! NCR ट्रैफिक व दूरी के आधार पर बेस्ट स्पॉट्स रैंक किए गए'
          : 'Live Geolocation active! Spots ranked by NCR traffic conditions & distance'
      );
    } catch (err) {
      // Fallback location set to NCR Ghaziabad center if browser permission denied
      setUserLocation({ lat: 28.6752, lng: 77.4382 });
      setToastMessage(
        language === 'hi'
          ? 'लोकेशन परमिशन बंद है। डिफ़ॉल्ट NCR सेन्टर का उपयोग किया जा रहा है'
          : 'Location access disabled. Using default NCR center for traffic routing'
      );
    } finally {
      setIsLocating(false);
    }
  };

  // Filtered & Traffic Route Optimized parking spots computation
  const filteredSpots = useMemo(() => {
    const baseList = spots.filter((spot) => {
      // City check
      if (selectedCity !== 'ALL' && spot.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      // Search query (title, address, locality)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = spot.title.toLowerCase().includes(q) || (spot.titleHi && spot.titleHi.toLowerCase().includes(q));
        const matchesLocality = spot.locality.toLowerCase().includes(q);
        const matchesAddress = spot.address.toLowerCase().includes(q);
        if (!matchesTitle && !matchesLocality && !matchesAddress) return false;
      }

      // Spot type
      if (spotTypeFilter !== 'ALL' && spot.spotType !== spotTypeFilter) {
        return false;
      }

      // Vehicle category
      if (vehicleFilter !== 'ALL' && !spot.vehicleTypes.includes(vehicleFilter)) {
        return false;
      }

      // Only vacant
      if (onlyVacantFilter && spot.vacantSpots <= 0) {
        return false;
      }

      // Max Price
      if (spot.pricePerHour > maxPrice) {
        return false;
      }

      return true;
    });

    if (userLocation) {
      const { optimizedSpots } = optimizeSpotsWithGeolocation(
        userLocation.lat,
        userLocation.lng,
        baseList
      );
      // Ensure 'Optimized Route' spot comes first, then sort by ETA
      return [...optimizedSpots].sort((a, b) => {
        if (a.trafficRoute?.isOptimizedRoute) return -1;
        if (b.trafficRoute?.isOptimizedRoute) return 1;
        return (a.trafficRoute?.etaMinutes || 99) - (b.trafficRoute?.etaMinutes || 99);
      });
    }

    return baseList;
  }, [spots, selectedCity, searchQuery, spotTypeFilter, vehicleFilter, onlyVacantFilter, maxPrice, userLocation]);

  // Handle Publish Host Spot
  const handlePublishSpot = (newSpot: ParkingSpot) => {
    const updated = [newSpot, ...spots];
    updateSpotsState(updated);

    // Update stats
    const updatedStats: UserStats = {
      ...userStats,
      karmaPoints: userStats.karmaPoints + 50,
      spotsListed: userStats.spotsListed + 1,
    };
    updateUserStatsState(updatedStats);

    setToastMessage(
      language === 'hi'
        ? 'बधाई हो! आपकी प्राइवेट पार्किंग लाइव हो गई (+50 Karma)'
        : 'Congratulations! Private parking listed successfully (+50 Karma)'
    );

    // Select the new spot on map
    setSelectedSpot(newSpot);
  };

  // Handle Submit Crowd Status Report
  const handleSubmitReport = (spotId: string, newReport: CrowdReport, newVacantCount: number) => {
    const updatedSpots = spots.map((spot) => {
      if (spot.id === spotId) {
        return {
          ...spot,
          vacantSpots: newVacantCount,
          lastUpdated: new Date().toISOString(),
          verifiedCount: spot.verifiedCount + 1,
          reports: [newReport, ...spot.reports],
        };
      }
      return spot;
    });

    updateSpotsState(updatedSpots);

    // Update stats with +15 Karma
    const updatedStats: UserStats = {
      ...userStats,
      karmaPoints: userStats.karmaPoints + 15,
      reportsSubmitted: userStats.reportsSubmitted + 1,
    };
    updateUserStatsState(updatedStats);

    setToastMessage(
      language === 'hi'
        ? 'धन्यवाद! लाइव पार्किंग अपडेट साझा करने के लिए +15 Karma पॉइंट मिले'
        : 'Thank you! Earned +15 Karma points for reporting live status'
    );
  };

  // Handle Reserve Booking
  const handleBookSpot = (newBooking: Booking) => {
    const updatedBookings = [newBooking, ...bookings];
    updateBookingsState(updatedBookings);

    // Update spot vacant count
    const updatedSpots = spots.map((s) => {
      if (s.id === newBooking.spotId) {
        return {
          ...s,
          vacantSpots: Math.max(0, s.vacantSpots - 1),
        };
      }
      return s;
    });
    updateSpotsState(updatedSpots);

    setToastMessage(
      language === 'hi'
        ? 'पार्किंग स्लॉट रिज़र्व हो गया! पास आपके डैशबोर्ड में उपलब्ध है'
        : 'Spot reserved successfully! Pass available in My Bookings'
    );
  };

  // Compute map center based on city selection
  const mapCenter = useMemo(() => {
    if (selectedCity === 'Delhi') return { lat: 28.6315, lng: 77.2167 };
    if (selectedCity === 'Noida') return { lat: 28.5708, lng: 77.3260 };
    if (selectedCity === 'Gurgaon') return { lat: 28.4950, lng: 77.0880 };
    // Default Ghaziabad RDC
    return { lat: 28.6752, lng: 77.4382 };
  }, [selectedCity]);

  const handleVerifyBooking = (bookingId: string) => {
    const updatedStats: UserStats = {
      ...userStats,
      karmaPoints: userStats.karmaPoints + 10,
    };
    updateUserStatsState(updatedStats);
    setToastMessage(
      language === 'hi'
        ? 'पास सत्यापित हुआ! +10 होस्ट कर्म अर्जित किए गए।'
        : 'QR Pass Verified! +10 Host Karma earned.'
    );
  };

  const handleAddReview = (
    bookingId: string,
    spotId: string,
    rating: number,
    comment: string
  ) => {
    const newReview = {
      id: `rev-${Date.now()}`,
      spotId,
      reviewerName: 'Verified Driver',
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    const updatedBookings = bookings.map((b) => {
      if (b.id === bookingId) {
        return {
          ...b,
          hasReviewed: true,
          review: newReview,
        };
      }
      return b;
    });
    updateBookingsState(updatedBookings);

    const updatedSpots = spots.map((spot) => {
      if (spot.id === spotId) {
        const existingReviews = spot.reviews || [];
        const currentRating = spot.rating || 5;
        const currentCount = spot.reviewsCount || existingReviews.length || (spot.spotType === 'private_host' ? 18 : 6);
        const newCount = currentCount + 1;
        const newAvg = Math.round((((currentRating * currentCount) + rating) / newCount) * 10) / 10;

        return {
          ...spot,
          rating: newAvg,
          reviewsCount: newCount,
          reviews: [newReview, ...existingReviews],
        };
      }
      return spot;
    });
    updateSpotsState(updatedSpots);

    const updatedStats: UserStats = {
      ...userStats,
      karmaPoints: userStats.karmaPoints + 15,
    };
    updateUserStatsState(updatedStats);

    const targetSpot = updatedSpots.find((s) => s.id === spotId);
    const newRatingVal = targetSpot ? targetSpot.rating : rating;

    setToastMessage(
      language === 'hi'
        ? `समीक्षा दर्ज हुई! औसत रेटिंग ${newRatingVal}★ हुई (+15 कर्म)`
        : `Host review submitted! Updated average rating to ${newRatingVal}★ (+15 Karma)`
    );
  };

  // Host spots listed by user
  const userHostedSpots = spots.filter((s) => s.spotType === 'private_host');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Top Navbar */}
      <Navbar
        language={language}
        onLanguageToggle={() => setLanguage((prev) => (prev === 'hi' ? 'en' : 'hi'))}
        selectedCity={selectedCity}
        onCitySelect={(c) => setSelectedCity(c)}
        onOpenHostModal={() => setIsHostModalOpen(true)}
        onOpenAIDrawer={() => setIsAIDrawerOpen(true)}
        onOpenUserBookings={() => setIsUserBookingsOpen(true)}
        onOpenQRScanner={() => setIsQRScannerOpen(true)}
        onOpenWallet={() => {
          setWalletModalMode('wallet_manage');
          setIsWalletModalOpen(true);
        }}
        walletBalance={wallet.balance}
        userStats={userStats}
      />

      {/* Hero Announcement & Filter Toolbar */}
      <section className="bg-slate-900/80 border-b border-slate-800/80 px-4 py-4">
        <div className="max-w-7xl mx-auto space-y-4">
          
          {/* Real-time Crowdsourced Hero Banner */}
          <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-amber-950/40 p-3.5 sm:p-4 rounded-2xl border border-emerald-500/20 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                <Radio className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white">
                  {language === 'hi'
                    ? 'क्राउड-सोर्स्ड लाइव पार्किंग नेटवर्क (गाज़ियाबाद व दिल्ली-NCR)'
                    : 'Crowdsourced Live Parking Network (Ghaziabad & Delhi-NCR)'}
                </h2>
                <p className="text-xs text-slate-300">
                  {language === 'hi'
                    ? 'चालक रियल-टाइम में खाली स्पॉट्स अपडेट कर रहे हैं। अपनी खाली प्राइवेट पार्किंग किराये पर देकर कमाई शुरू करें!'
                    : 'Drivers update parking spots live. Homeowners rent private driveways on hourly terms!'}
                </p>
              </div>
            </div>

            <button
              id="hero-host-spot-cta"
              onClick={() => setIsHostModalOpen(true)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20 hover:from-amber-400 hover:to-orange-400 transition-all flex items-center justify-center space-x-1.5 shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{language === 'hi' ? 'घर की पार्किंग लिस्ट करें' : 'List My Driveway'}</span>
            </button>
          </div>

          {/* Search Input Bar & Quick Filters */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            
            {/* Search Box */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="search-input-locality"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'इलाका या लैंडमार्क खोजें (उदा. RDC, इंदिरपुरम, CP Delhi, Sector 62)...'
                    : 'Search locality or landmark (e.g., RDC, Indirapuram, CP Delhi, Sector 62)...'
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* GPS Geolocation Traffic Route Trigger Button */}
            <button
              id="btn-detect-geolocation"
              onClick={handleDetectLocation}
              disabled={isLocating}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-400/20 transition-all active:scale-95 disabled:opacity-50 shrink-0 border-2 border-slate-900"
              title="Detect your exact location & rank spots by live traffic conditions & distance"
            >
              <Navigation className={`w-4 h-4 text-slate-950 shrink-0 ${isLocating ? 'animate-spin' : ''}`} />
              <span className="whitespace-nowrap">
                {isLocating
                  ? (language === 'hi' ? 'ट्रैफिक स्कैनिंग...' : 'Locating & Calculating...')
                  : (language === 'hi' ? '📍 GPS बेस्ट रूट स्पॉट्स' : '📍 Find Best Route (GPS)')}
              </span>
            </button>

            {/* Simulated Location Preset Chips for NCR Traffic testing */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/60 text-xs">
            <span className="text-slate-400 font-bold text-[11px] uppercase tracking-wider flex items-center space-x-1">
              <Navigation className="w-3 h-3 text-emerald-400" />
              <span>{language === 'hi' ? 'स्मार्ट रूट ओरिजिन:' : 'Simulate Origin:'}</span>
            </span>
            {[
              { name: 'Ghaziabad RDC', lat: 28.6752, lng: 77.4382 },
              { name: 'Indirapuram GZB', lat: 28.6369, lng: 77.3705 },
              { name: 'CP Delhi', lat: 28.6315, lng: 77.2167 },
              { name: 'Sector 62 Noida', lat: 28.625, lng: 77.3725 },
              { name: 'Cyber Hub Gurgaon', lat: 28.495, lng: 77.089 },
            ].map((hub) => {
              const isCurrent =
                userLocation &&
                Math.abs(userLocation.lat - hub.lat) < 0.01 &&
                Math.abs(userLocation.lng - hub.lng) < 0.01;
              return (
                <button
                  key={hub.name}
                  onClick={() => {
                    setUserLocation({ lat: hub.lat, lng: hub.lng });
                    setToastMessage(
                      language === 'hi'
                        ? `${hub.name} से ट्रैफिक-ऑप्टिमाइज्ड रूट की गणना की गई`
                        : `Calculated traffic-optimized route starting from ${hub.name}`
                    );
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center space-x-1 ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm'
                      : 'bg-slate-900 text-slate-300 border-slate-750 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>📍</span>
                  <span>{hub.name}</span>
                </button>
              );
            })}
          </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Spot Type Filter */}
              <select
                id="filter-spot-type"
                value={spotTypeFilter}
                onChange={(e) => setSpotTypeFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
              >
                <option value="ALL">🏠+🅿️ All Parking Types</option>
                <option value="private_host">🏠 Private Driveway Hosts</option>
                <option value="public_paid">🅿️ Public Paid Parking</option>
                <option value="crowdsourced_free">🟢 Free Street Parking</option>
              </select>

              {/* Vehicle Filter */}
              <select
                id="filter-vehicle-type"
                value={vehicleFilter}
                onChange={(e) => setVehicleFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
              >
                <option value="ALL">🚗 All Vehicles</option>
                <option value="hatchback">🚘 Hatchback / Sedan</option>
                <option value="suv">🚙 SUV / Heavy Car</option>
                <option value="2_wheeler">🛵 2-Wheeler / Bike</option>
                <option value="ev_charge">⚡ EV Charging Point</option>
              </select>

              {/* Vacant Only Checkbox Pill */}
              <button
                id="filter-only-vacant"
                onClick={() => setOnlyVacantFilter(!onlyVacantFilter)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
                  onlyVacantFilter
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60'
                    : 'bg-slate-950 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${onlyVacantFilter ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
                <span>{language === 'hi' ? 'केवल खाली स्पॉट्स' : 'Only Vacant'}</span>
              </button>
            </div>
          </div>

          {/* Mobile View Toggle Switch */}
          <div className="flex items-center justify-between md:hidden pt-1 border-t border-slate-800">
            <span className="text-xs text-slate-400 font-medium">
              {filteredSpots.length} {language === 'hi' ? 'स्पॉट्स उपलब्ध' : 'spots found'}
            </span>

            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                id="btn-mobile-view-map"
                onClick={() => setMobileView('map')}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all ${
                  mobileView === 'map'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Map</span>
              </button>
              <button
                id="btn-mobile-view-list"
                onClick={() => setMobileView('list')}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all ${
                  mobileView === 'list'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List ({filteredSpots.length})</span>
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Main Split Layout: Interactive Map + Parking Cards Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Map Column (6 columns on Desktop) */}
        <div
          className={`lg:col-span-6 h-[480px] lg:h-[calc(100vh-260px)] sticky top-24 ${
            mobileView === 'map' ? 'block' : 'hidden lg:block'
          }`}
        >
          <ParkingMap
            spots={filteredSpots}
            selectedSpotId={selectedSpot?.id || null}
            onSelectSpot={(spot) => setSelectedSpot(spot)}
            language={language}
            centerCoordinates={mapCenter}
          />
        </div>

        {/* Spot Cards List Column (6 columns on Desktop) */}
        <div
          className={`lg:col-span-6 space-y-4 ${
            mobileView === 'list' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* List Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-300 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>
                {language === 'hi'
                  ? `पार्किंग स्थल (${filteredSpots.length})`
                  : `Available Spots (${filteredSpots.length})`}
              </span>
            </h3>

            <span className="text-xs text-slate-400">
              Showing {selectedCity === 'ALL' ? 'Delhi-NCR & Ghaziabad' : selectedCity}
            </span>
          </div>

          {/* Empty State */}
          {filteredSpots.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
              <h4 className="text-base font-bold text-white">
                {language === 'hi' ? 'कोई पार्किंग नहीं मिली' : 'No Parking Spots Found'}
              </h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {language === 'hi'
                  ? 'आपके चुने हुए फिल्टर में कोई पार्किंग नहीं है। कृपया सर्च टर्म बदलें या अपनी पार्किंग किराये पर दें!'
                  : 'No spots match your current filters. Try relaxing search criteria or host your private spot!'}
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSpotTypeFilter('ALL');
                  setVehicleFilter('ALL');
                  setOnlyVacantFilter(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-400 border border-slate-700"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredSpots.map((spot) => (
                <ParkingCard
                  key={spot.id}
                  spot={spot}
                  language={language}
                  onSelectSpot={(s) => setSelectedSpot(s)}
                  onOpenReportModal={(s) => setReportingSpot(s)}
                  isSelected={selectedSpot?.id === spot.id}
                />
              ))}
            </div>
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800/80 mt-auto py-6 px-4 text-center text-xs text-slate-400 space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-slate-300">ParkShare NCR • Crowdsourced Parking & Driveway Rentals</span>
        </div>
        <p>
          Designed for Ghaziabad, Indirapuram, Vaishali, Raj Nagar Extension, Delhi-NCR, Noida & Gurgaon.
        </p>
      </footer>

      {/* Modals & Drawers */}
      <SpotDetailModal
        spot={selectedSpot}
        language={language}
        walletBalance={wallet.balance}
        onClose={() => setSelectedSpot(null)}
        onBookSpot={handleBookSpot}
        onOpenReportModal={(s) => {
          setSelectedSpot(null);
          setReportingSpot(s);
        }}
        onOpenPaymentCheckout={handleTriggerPaymentCheckout}
      />

      <PaymentWalletModal
        isOpen={isWalletModalOpen}
        mode={walletModalMode}
        wallet={wallet}
        language={language}
        bookingDetails={checkoutTarget}
        onClose={() => setIsWalletModalOpen(false)}
        onLoadWallet={handleLoadWallet}
        onConfirmPayment={handleConfirmBookingPayment}
      />

      <HostSpotModal
        isOpen={isHostModalOpen}
        onClose={() => setIsHostModalOpen(false)}
        language={language}
        onPublishSpot={handlePublishSpot}
      />

      <ReportStatusModal
        spot={reportingSpot}
        isOpen={Boolean(reportingSpot)}
        onClose={() => setReportingSpot(null)}
        language={language}
        onSubmitReport={handleSubmitReport}
      />

      <AIAssistantDrawer
        isOpen={isAIDrawerOpen}
        onClose={() => setIsAIDrawerOpen(false)}
        language={language}
        spots={spots}
      />

      <UserBookingsModal
        isOpen={isUserBookingsOpen}
        onClose={() => setIsUserBookingsOpen(false)}
        bookings={bookings}
        userStats={userStats}
        hostedSpots={userHostedSpots}
        language={language}
        onOpenQRScanner={() => {
          setIsUserBookingsOpen(false);
          setIsQRScannerOpen(true);
        }}
        onTriggerToast={(msg) => setToastMessage(msg)}
        onAddReview={handleAddReview}
      />

      <QRVerificationModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        bookings={bookings}
        language={language}
        onVerifyBooking={handleVerifyBooking}
      />

      {toastMessage && (
        <ToastNotification
          message={toastMessage}
          onClose={() => setToastMessage(null)}
        />
      )}

    </div>
  );
}
