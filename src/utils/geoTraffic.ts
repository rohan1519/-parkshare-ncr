import { ParkingSpot, TrafficRouteInfo } from '../types';

// Haversine formula to compute geographical distance in km
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

// Estimates traffic conditions and route ETA based on location, time, and crowd signals
export function computeSpotTrafficRoute(
  userLat: number,
  userLng: number,
  spot: ParkingSpot
): TrafficRouteInfo {
  const dist = calculateDistanceKm(
    userLat,
    userLng,
    spot.coordinates.lat,
    spot.coordinates.lng
  );

  // Deterministic traffic simulation based on locality name and current hour
  const currentHour = new Date().getHours();
  const isPeakHour = (currentHour >= 8 && currentHour <= 11) || (currentHour >= 17 && currentHour <= 20);

  // Higher congestion in major hubs during peak hours
  const isBusyHub =
    spot.locality.toLowerCase().includes('connaught') ||
    spot.locality.toLowerCase().includes('cyber') ||
    spot.locality.toLowerCase().includes('anand vihar') ||
    spot.locality.toLowerCase().includes('sector 18');

  let trafficLevel: 'low' | 'moderate' | 'heavy' = 'low';
  let speedKmh = 35; // base speed in city
  let delayMins = 0;

  if (isPeakHour && isBusyHub) {
    trafficLevel = 'heavy';
    speedKmh = 18;
    delayMins = 12;
  } else if (isPeakHour || isBusyHub) {
    trafficLevel = 'moderate';
    speedKmh = 25;
    delayMins = 5;
  } else if (spot.vacantSpots <= 2) {
    trafficLevel = 'moderate';
    delayMins = 3;
  }

  // Calculate ETA minutes
  const travelMins = Math.ceil((dist / speedKmh) * 60) + delayMins;
  const etaMinutes = Math.max(2, travelMins);

  // Calculate composite traffic score (higher is better)
  // Factors: short ETA, good vacancy ratio, high rating, verified status
  const vacancyRatio = spot.totalSpots > 0 ? spot.vacantSpots / spot.totalSpots : 0.5;
  const etaScore = Math.max(0, 100 - etaMinutes * 3);
  const vacancyScore = vacancyRatio * 30;
  const ratingScore = (spot.rating || 4.5) * 6;
  const trafficBonus = trafficLevel === 'low' ? 20 : trafficLevel === 'moderate' ? 10 : 0;

  const totalScore = Math.round(etaScore + vacancyScore + ratingScore + trafficBonus);

  let routeSummary = `Via ${spot.locality} Bypass`;
  if (trafficLevel === 'low') {
    routeSummary = `Clear Traffic via ${spot.locality} Ring Road`;
  } else if (trafficLevel === 'moderate') {
    routeSummary = `Moderate Flow via ${spot.locality} Flyover`;
  } else {
    routeSummary = `Heavy Corridor - Slow Moving near ${spot.locality}`;
  }

  return {
    distanceKm: dist,
    etaMinutes,
    trafficLevel,
    trafficScore: totalScore,
    routeSummary,
  };
}

// Ranks all spots based on traffic route efficiency and flags the best spot
export function optimizeSpotsWithGeolocation(
  userLat: number,
  userLng: number,
  spots: ParkingSpot[]
): { optimizedSpots: ParkingSpot[]; bestSpotId: string | null } {
  if (!spots || spots.length === 0) {
    return { optimizedSpots: [], bestSpotId: null };
  }

  // Calculate routes for all spots
  const spotsWithRoute = spots.map((spot) => {
    const route = computeSpotTrafficRoute(userLat, userLng, spot);
    return {
      ...spot,
      trafficRoute: route,
    };
  });

  // Find the highest scoring spot that has vacant spaces available
  const availableSpots = spotsWithRoute.filter((s) => s.vacantSpots > 0);
  const pool = availableSpots.length > 0 ? availableSpots : spotsWithRoute;

  let bestSpotId: string | null = null;
  let highestScore = -1;

  pool.forEach((s) => {
    if (s.trafficRoute && (s.trafficRoute.trafficScore || 0) > highestScore) {
      highestScore = s.trafficRoute.trafficScore || 0;
      bestSpotId = s.id;
    }
  });

  // Mark best spot
  const finalSpots = spotsWithRoute.map((spot) => ({
    ...spot,
    trafficRoute: {
      ...spot.trafficRoute!,
      isOptimizedRoute: spot.id === bestSpotId,
    },
  }));

  return {
    optimizedSpots: finalSpots,
    bestSpotId,
  };
}

// Browser Geolocation Helper
export function requestUserGeolocation(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  });
}
