export type SpotType = 'private_host' | 'public_paid' | 'crowdsourced_free';

export type VehicleCategory = '2_wheeler' | 'hatchback' | 'suv' | 'ev_charge';

export type Amenity = 'cctv' | 'covered_shade' | 'ev_charger' | 'gated' | '24_7_access' | 'valet' | 'security_guard';

export interface CrowdReport {
  id: string;
  timestamp: string;
  status: 'empty' | 'moderate' | 'full';
  vacantCountEstimate?: number;
  reporterName: string;
  notes?: string;
  upvotes: number;
}

export interface HostInfo {
  name: string;
  phone: string;
  houseNumber: string;
  isVerifiedHost: boolean;
  upiId?: string;
}

export interface Review {
  id: string;
  spotId: string;
  reviewerName: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string; // ISO date string
}

export interface TrafficRouteInfo {
  distanceKm: number;
  etaMinutes: number;
  trafficLevel: 'low' | 'moderate' | 'heavy';
  isOptimizedRoute?: boolean;
  trafficScore?: number;
  routeSummary?: string;
}

export interface ParkingSpot {
  id: string;
  title: string;
  titleHi: string;
  address: string;
  locality: string;
  city: 'Ghaziabad' | 'Delhi' | 'Noida' | 'Gurgaon' | string;
  coordinates: {
    lat: number;
    lng: number;
  };
  spotType: SpotType;
  totalSpots: number;
  vacantSpots: number;
  pricePerHour: number; // 0 for free
  vehicleTypes: VehicleCategory[];
  amenities: Amenity[];
  hostInfo?: HostInfo;
  lastUpdated: string; // ISO date string or relative text
  verifiedCount: number;
  rating: number;
  reviewsCount?: number;
  reviews?: Review[];
  images: string[];
  description?: string;
  descriptionHi?: string;
  operatingHours?: string;
  reports: CrowdReport[];
  trafficRoute?: TrafficRouteInfo;
}

export interface Booking {
  id: string;
  spotId: string;
  spotTitle: string;
  spotAddress: string;
  vehicleNumber: string;
  vehicleType: VehicleCategory;
  startTime: string; // ISO string
  durationHours: number;
  totalAmount: number;
  status: 'active' | 'completed' | 'cancelled';
  qrCode: string;
  hostPhone?: string;
  notified15Min?: boolean;
  hasReviewed?: boolean;
  review?: Review;
  paymentMethod?: 'wallet' | 'upi' | 'card' | 'cash';
  paymentTxnId?: string;
}

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  timestamp: string; // ISO date string
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'wallet_balance' | 'payout' | 'cash';
  status: 'success' | 'failed' | 'pending';
  referenceId: string;
  spotTitle?: string;
}

export interface UserWallet {
  balance: number;
  transactions: WalletTransaction[];
}

export interface UserStats {
  karmaPoints: number;
  reportsSubmitted: number;
  spotsListed: number;
  totalEarnings: number;
}

export type Language = 'en' | 'hi';
