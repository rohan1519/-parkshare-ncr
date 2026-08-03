import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ParkingSpot, Language } from '../types';
import { MapPin, Navigation2, ShieldCheck, Home, Zap } from 'lucide-react';

interface ParkingMapProps {
  spots: ParkingSpot[];
  selectedSpotId: string | null;
  onSelectSpot: (spot: ParkingSpot) => void;
  language: Language;
  centerCoordinates?: { lat: number; lng: number };
}

export const ParkingMap: React.FC<ParkingMapProps> = ({
  spots,
  selectedSpotId,
  onSelectSpot,
  language,
  centerCoordinates = { lat: 28.6752, lng: 77.4382 }, // Default Ghaziabad RDC
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  // Safe coordinate validation helper
  const getValidLat = (lat: any, defaultLat = 28.6752): number => {
    if (lat === null || lat === undefined || lat === '' || typeof lat === 'boolean') {
      return defaultLat;
    }
    const num = Number(lat);
    if (isNaN(num) || !isFinite(num) || num < -90 || num > 90) {
      return defaultLat;
    }
    return num;
  };

  const getValidLng = (lng: any, defaultLng = 77.4382): number => {
    if (lng === null || lng === undefined || lng === '' || typeof lng === 'boolean') {
      return defaultLng;
    }
    const num = Number(lng);
    if (isNaN(num) || !isFinite(num) || num < -180 || num > 180) {
      return defaultLng;
    }
    return num;
  };

  // Initialize map once
  useEffect(() => {
    if (!mapContainerRef.current || leafletMapRef.current) return;

    const initialLat = getValidLat(centerCoordinates?.lat, 28.6752);
    const initialLng = getValidLng(centerCoordinates?.lng, 77.4382);

    // Standard OpenStreetMap tiles
    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 13,
      zoomControl: false,
    });

    // Dark-styled map tiles for sleek anti-slop aesthetic
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersGroupRef.current = markersGroup;
    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  // Handle container resize (e.g. when mobile tab toggles between list/map view)
  useEffect(() => {
    if (!mapContainerRef.current || !leafletMapRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      if (leafletMapRef.current) {
        leafletMapRef.current.invalidateSize();
      }
    });

    resizeObserver.observe(mapContainerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Update center when props change
  useEffect(() => {
    if (leafletMapRef.current && centerCoordinates) {
      const map = leafletMapRef.current;
      map.invalidateSize();

      const flyLat = getValidLat(centerCoordinates.lat, 28.6752);
      const flyLng = getValidLng(centerCoordinates.lng, 77.4382);

      const size = map.getSize();
      if (size.x > 0 && size.y > 0) {
        try {
          map.flyTo([flyLat, flyLng], 14, { duration: 1.2 });
        } catch {
          map.setView([flyLat, flyLng], 14);
        }
      } else {
        map.setView([flyLat, flyLng], 14);
      }
    }
  }, [centerCoordinates?.lat, centerCoordinates?.lng]);

  // Update markers when spots change
  useEffect(() => {
    if (!leafletMapRef.current || !markersGroupRef.current) return;

    const markersGroup = markersGroupRef.current;
    markersGroup.clearLayers();

    spots.forEach((spot) => {
      if (!spot || !spot.coordinates) return;

      const spotLat = getValidLat(spot.coordinates.lat, NaN);
      const spotLng = getValidLng(spot.coordinates.lng, NaN);

      // Skip spots with invalid coordinates to prevent Leaflet throw
      if (isNaN(spotLat) || isNaN(spotLng)) return;

      const isSelected = spot.id === selectedSpotId;
      const isVacant = spot.vacantSpots > 0;

      // Color coding & icons according to spotType
      let badgeBg = 'bg-emerald-600 border-emerald-400';
      let iconSymbol = '🅿️';
      let labelText = spot.pricePerHour === 0 ? 'FREE' : `₹${spot.pricePerHour}/h`;

      if (spot.spotType === 'private_host') {
        badgeBg = 'bg-amber-600 border-amber-300';
        iconSymbol = '🏠';
      } else if (spot.spotType === 'public_paid') {
        badgeBg = 'bg-blue-600 border-blue-400';
        iconSymbol = '🅿️';
      }

      if (!isVacant) {
        badgeBg = 'bg-rose-700 border-rose-400 opacity-75';
        labelText = 'FULL';
      }

      const customIconHtml = `
        <div class="relative group cursor-pointer transform transition-all ${isSelected ? 'scale-125 z-50' : 'hover:scale-110'}">
          <div class="flex items-center space-x-1 ${badgeBg} text-white font-extrabold text-[11px] px-2 py-1 rounded-full shadow-lg border ring-2 ring-slate-900/80 whitespace-nowrap">
            <span>${iconSymbol}</span>
            <span>${labelText}</span>
            ${spot.amenities.includes('ev_charger') ? '<span class="text-yellow-300">⚡</span>' : ''}
          </div>
          <div class="w-2 h-2 bg-slate-900 rotate-45 mx-auto -mt-1 shadow-md"></div>
        </div>
      `;

      const customDivIcon = L.divIcon({
        html: customIconHtml,
        className: 'custom-leaflet-marker',
        iconSize: [80, 32],
        iconAnchor: [40, 32],
      });

      const marker = L.marker([spotLat, spotLng], {
        icon: customDivIcon,
      });

      // Marker click callback
      marker.on('click', () => {
        onSelectSpot(spot);
      });

      markersGroup.addLayer(marker);
    });
  }, [spots, selectedSpotId]);

  const handleLocateUser = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userLat = getValidLat(pos.coords?.latitude, 28.6752);
          const userLng = getValidLng(pos.coords?.longitude, 77.4382);
          if (leafletMapRef.current) {
            const map = leafletMapRef.current;
            map.invalidateSize();
            const size = map.getSize();
            if (size.x > 0 && size.y > 0) {
              try {
                map.flyTo([userLat, userLng], 15);
              } catch {
                map.setView([userLat, userLng], 15);
              }
            } else {
              map.setView([userLat, userLng], 15);
            }

            // Add user pin marker
            const userIcon = L.divIcon({
              html: `<div class="w-6 h-6 bg-cyan-500 ring-4 ring-cyan-400/40 rounded-full animate-pulse border-2 border-white shadow-lg"></div>`,
              className: 'user-location-marker',
              iconSize: [24, 24],
            });
            L.marker([userLat, userLng], { icon: userIcon })
              .addTo(map)
              .bindPopup(language === 'hi' ? 'आपकी वर्तमान लोकेशन' : 'Your Location')
              .openPopup();
          }
        },
        () => {
          alert(
            language === 'hi'
              ? 'लोकेशन एक्सेस नहीं मिल सका। गाज़ियाबाद सेंटर पर मैप सेट किया गया है।'
              : 'Could not fetch geolocation. Set map to Ghaziabad center.'
          );
        }
      );
    }
  };

  return (
    <div className="relative w-full h-full min-h-[350px] rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
      {/* Map Container */}
      <div id="leaflet-map-canvas" ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Locate Me Floating Button */}
      <button
        id="btn-locate-user-map"
        onClick={handleLocateUser}
        className="absolute top-4 right-4 z-20 px-3 py-2 bg-slate-900/90 hover:bg-slate-800 text-cyan-400 font-semibold text-xs rounded-xl shadow-lg border border-slate-700/80 backdrop-blur-md flex items-center space-x-1.5 transition-all"
        title="Find My Location"
      >
        <Navigation2 className="w-4 h-4 text-cyan-400 animate-spin-slow" />
        <span>{language === 'hi' ? 'मेरी लोकेशन' : 'Locate Me'}</span>
      </button>

      {/* Map Legend Bar */}
      <div className="absolute bottom-4 left-4 z-20 bg-slate-900/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-800 shadow-xl flex items-center space-x-3 text-[11px]">
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          <span className="text-slate-300 font-medium">
            {language === 'hi' ? 'प्राइवेट पार्किंग' : 'Private Host'}
          </span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
          <span className="text-slate-300 font-medium">
            {language === 'hi' ? 'सरकारी/पब्लिक' : 'Public Paid'}
          </span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span className="text-slate-300 font-medium">
            {language === 'hi' ? 'फ्री स्ट्रीट' : 'Free Street'}
          </span>
        </div>
      </div>
    </div>
  );
};
