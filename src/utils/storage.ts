import { ParkingSpot, Booking, UserStats, UserWallet, WalletTransaction } from '../types';
import { initialParkingSpots } from '../data/initialParkingSpots';

const SPOTS_STORAGE_KEY = 'parkshare_ncr_spots_v1';
const BOOKINGS_STORAGE_KEY = 'parkshare_ncr_bookings_v1';
const STATS_STORAGE_KEY = 'parkshare_ncr_user_stats_v1';
const WALLET_STORAGE_KEY = 'parkshare_ncr_wallet_v1';

export function getStoredSpots(): ParkingSpot[] {
  try {
    const raw = localStorage.getItem(SPOTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(SPOTS_STORAGE_KEY, JSON.stringify(initialParkingSpots));
      return initialParkingSpots;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(SPOTS_STORAGE_KEY, JSON.stringify(initialParkingSpots));
      return initialParkingSpots;
    }

    // Ensure all spot objects have valid numeric coordinates
    return parsed.map((spot: any) => {
      const rawLat = spot?.coordinates?.lat;
      const rawLng = spot?.coordinates?.lng;

      const latNum = (rawLat !== null && rawLat !== undefined && rawLat !== '') ? Number(rawLat) : NaN;
      const lngNum = (rawLng !== null && rawLng !== undefined && rawLng !== '') ? Number(rawLng) : NaN;

      const validLat = (!isNaN(latNum) && isFinite(latNum) && latNum > 5 && latNum < 40) ? latNum : 28.6752;
      const validLng = (!isNaN(lngNum) && isFinite(lngNum) && lngNum > 60 && lngNum < 100) ? lngNum : 77.4382;

      return {
        ...spot,
        coordinates: {
          lat: validLat,
          lng: validLng,
        },
      };
    });
  } catch (err) {
    console.error('Error loading spots from localStorage:', err);
    return initialParkingSpots;
  }
}

export function saveSpots(spots: ParkingSpot[]): void {
  try {
    localStorage.setItem(SPOTS_STORAGE_KEY, JSON.stringify(spots));
  } catch (err) {
    console.error('Error saving spots:', err);
  }
}

export function getStoredBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

export function saveBookings(bookings: Booking[]): void {
  try {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
  } catch (err) {
    console.error('Error saving bookings:', err);
  }
}

export function getStoredUserStats(): UserStats {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) {
      const initialStats: UserStats = {
        karmaPoints: 120,
        reportsSubmitted: 4,
        spotsListed: 0,
        totalEarnings: 0
      };
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(initialStats));
      return initialStats;
    }
    return JSON.parse(raw);
  } catch (err) {
    return { karmaPoints: 120, reportsSubmitted: 4, spotsListed: 0, totalEarnings: 0 };
  }
}

export function saveUserStats(stats: UserStats): void {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch (err) {
    console.error('Error saving user stats:', err);
  }
}

export function getStoredWallet(): UserWallet {
  try {
    const raw = localStorage.getItem(WALLET_STORAGE_KEY);
    if (!raw) {
      const initialWallet: UserWallet = {
        balance: 500,
        transactions: [
          {
            id: 'txn-welcome-01',
            type: 'credit',
            amount: 500,
            description: 'ParkShare Welcome Bonus Credit',
            timestamp: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
            paymentMethod: 'payout',
            status: 'success',
            referenceId: 'TXN-PARK-INIT-500',
          },
        ],
      };
      localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(initialWallet));
      return initialWallet;
    }
    return JSON.parse(raw);
  } catch (err) {
    return {
      balance: 500,
      transactions: [],
    };
  }
}

export function saveWallet(wallet: UserWallet): void {
  try {
    localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(wallet));
  } catch (err) {
    console.error('Error saving wallet state:', err);
  }
}

// Calculate distance in KM using Haversine formula
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
