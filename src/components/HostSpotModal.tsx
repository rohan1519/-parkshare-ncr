import React, { useState } from 'react';
import { ParkingSpot, Language, Amenity, VehicleCategory } from '../types';
import { X, Home, MapPin, ShieldCheck, Sparkles, Zap, Phone, Plus, Check, Bot } from 'lucide-react';
import confetti from 'canvas-confetti';

interface HostSpotModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onPublishSpot: (newSpot: ParkingSpot) => void;
}

export const HostSpotModal: React.FC<HostSpotModalProps> = ({
  isOpen,
  onClose,
  language,
  onPublishSpot,
}) => {
  if (!isOpen) return null;

  const [hostName, setHostName] = useState('');
  const [hostPhone, setHostPhone] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [city, setCity] = useState('Ghaziabad');
  const [locality, setLocality] = useState('Indirapuram');
  const [fullAddress, setFullAddress] = useState('');
  const [title, setTitle] = useState('');
  const [pricePerHour, setPricePerHour] = useState(25);
  const [totalSpots, setTotalSpots] = useState(2);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiPriceSuggestion, setAiPriceSuggestion] = useState<string | null>(null);

  const [selectedVehicles, setSelectedVehicles] = useState<VehicleCategory[]>([
    'hatchback',
    'suv',
    'ev_charge',
  ]);

  const [selectedAmenities, setSelectedAmenities] = useState<Amenity[]>([
    'cctv',
    'gated',
    'covered_shade',
  ]);

  const toggleVehicle = (v: VehicleCategory) => {
    setSelectedVehicles((prev) =>
      prev.includes(v) ? prev.filter((item) => item !== v) : [...prev, v]
    );
  };

  const toggleAmenity = (a: Amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(a) ? prev.filter((item) => item !== a) : [...prev, a]
    );
  };

  // AI Price Recommendation call to server API
  const handleFetchAIPriceEstimate = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Give a realistic hourly rental price recommendation in INR for a private driveway parking spot in ${locality}, ${city}. Also briefly explain why in 2 sentences.`,
          language,
        }),
      });
      const data = await res.json();
      if (data.reply) {
        setAiPriceSuggestion(data.reply);
      }
    } catch (err) {
      setAiPriceSuggestion(
        language === 'hi'
          ? 'सुझाव: गाज़ियाबाद/नोएडा रिहाइशी इलाकों में ₹20-₹35/घंटा तथा दिल्ली कमर्शियल इलाकों में ₹40-₹60/घंटा आदर्श किराया है।'
          : 'Recommendation: ₹20-₹35/hr is standard for Ghaziabad residential driveways, ₹40-₹60/hr for commercial areas.'
      );
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostName || !hostPhone || !locality || !title) return;

    // Approximate geocoordinates offset based on selected city
    let baseLat = 28.6752;
    let baseLng = 77.4382;
    if (city === 'Delhi') {
      baseLat = 28.6315;
      baseLng = 77.2167;
    } else if (city === 'Noida') {
      baseLat = 28.5708;
      baseLng = 77.3260;
    } else if (city === 'Gurgaon') {
      baseLat = 28.4950;
      baseLng = 77.0880;
    }

    // Add tiny random offset so custom spots don't overlap exactly on coordinates
    const randomOffsetLat = (Math.random() - 0.5) * 0.04;
    const randomOffsetLng = (Math.random() - 0.5) * 0.04;

    const calculatedLat = Number(baseLat + randomOffsetLat);
    const calculatedLng = Number(baseLng + randomOffsetLng);

    const newSpot: ParkingSpot = {
      id: `spot-host-custom-${Date.now()}`,
      title: title,
      titleHi: title,
      address: fullAddress || `${houseNumber}, ${locality}, ${city}`,
      locality,
      city,
      coordinates: {
        lat: !isNaN(calculatedLat) && isFinite(calculatedLat) ? calculatedLat : 28.6752,
        lng: !isNaN(calculatedLng) && isFinite(calculatedLng) ? calculatedLng : 77.4382,
      },
      spotType: 'private_host',
      totalSpots: Number(totalSpots),
      vacantSpots: Number(totalSpots),
      pricePerHour: Number(pricePerHour),
      vehicleTypes: selectedVehicles,
      amenities: selectedAmenities,
      hostInfo: {
        name: hostName,
        phone: hostPhone,
        houseNumber: houseNumber || '1',
        isVerifiedHost: true,
        upiId: `${hostPhone.replace(/\D/g, '')}@upi`,
      },
      lastUpdated: new Date().toISOString(),
      verifiedCount: 1,
      rating: 5.0,
      images: [
        'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80',
      ],
      description: `Private host driveway listed by ${hostName}. Gated space available for hourly rent.`,
      descriptionHi: `${hostName} द्वारा किराये पर उपलब्ध प्राइवेट पार्किंग। गेटेड सुरक्षा व सुलभ रास्ता।`,
      operatingHours: '24/7 Open',
      reports: [
        {
          id: `rep-init-${Date.now()}`,
          timestamp: new Date().toISOString(),
          status: 'empty',
          vacantCountEstimate: Number(totalSpots),
          reporterName: hostName,
          notes: 'Spot newly listed & ready for bookings!',
          upvotes: 5,
        },
      ],
    };

    // Confetti burst
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.5 },
    });

    onPublishSpot(newSpot);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        id="host-spot-modal"
        className="relative w-full max-w-xl bg-white border-4 border-slate-900 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] overflow-hidden my-auto max-h-[92vh] flex flex-col text-slate-900"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-yellow-400 border-b-4 border-slate-900 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-slate-900 text-yellow-400 border-2 border-slate-900 flex items-center justify-center font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <Home className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase text-slate-900">
                {language === 'hi'
                  ? 'अपनी प्राइवेट पार्किंग किराये पर दें'
                  : 'Rent Out Private Parking (Host Spot)'}
              </h2>
              <p className="text-xs text-slate-900 font-bold">
                {language === 'hi'
                  ? 'घर के बाहर खाली ड्राइववे या प्लॉट से रोजाना पैसे कमाएं'
                  : 'Earn passive income from your empty driveway or vacant yard'}
              </p>
            </div>
          </div>

          <button
            id="btn-close-host-modal"
            onClick={onClose}
            className="p-1.5 bg-white hover:bg-slate-100 text-slate-900 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 text-slate-900 bg-slate-50">
          
          {/* Owner Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                {language === 'hi' ? 'आपका नाम (Host Name)' : 'Your Name'}
              </label>
              <input
                type="text"
                required
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="e.g. Rajesh Kumar"
                className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-bold text-sm shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                {language === 'hi' ? 'मोबाइल नंबर (Phone)' : 'Mobile Number'}
              </label>
              <input
                type="tel"
                required
                value={hostPhone}
                onChange={(e) => setHostPhone(e.target.value)}
                placeholder="e.g. 98765 43210"
                className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-bold text-sm shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
              />
            </div>
          </div>

          {/* Location & City */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                {language === 'hi' ? 'शहर (City)' : 'City'}
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-bold text-sm shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
              >
                <option value="Ghaziabad">Ghaziabad (गाज़ियाबाद)</option>
                <option value="Delhi">Delhi (दिल्ली)</option>
                <option value="Noida">Noida (नोएडा)</option>
                <option value="Gurgaon">Gurgaon (गुड़गांव)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                {language === 'hi' ? 'इलाका (Locality)' : 'Locality'}
              </label>
              <input
                type="text"
                required
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g. Indirapuram / RDC"
                className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-bold text-sm shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                {language === 'hi' ? 'मकान/गेट न. (House No)' : 'House / Gate No.'}
              </label>
              <input
                type="text"
                value={houseNumber}
                onChange={(e) => setHouseNumber(e.target.value)}
                placeholder="e.g. Plot 412"
                className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-bold text-sm shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-900 mb-1">
              {language === 'hi' ? 'पार्किंग का शीर्षक (Spot Title)' : 'Spot Title'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Gated Driveway Space near Habitat Centre"
              className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-bold text-sm shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none focus:bg-yellow-50"
            />
          </div>

          {/* Price & Capacity with AI Price Button */}
          <div className="bg-yellow-100 p-3.5 border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-slate-900 flex items-center space-x-1">
                <Sparkles className="w-4 h-4 text-yellow-600" />
                <span>{language === 'hi' ? 'किराया व स्लॉट क्षमता' : 'Rate & Capacity'}</span>
              </span>

              <button
                type="button"
                onClick={handleFetchAIPriceEstimate}
                disabled={isAiLoading}
                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white border-2 border-slate-900 text-xs font-black uppercase shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-1 transition-all"
              >
                <Bot className="w-3.5 h-3.5 text-white" />
                <span>{isAiLoading ? 'Analyzing...' : 'AI Price Suggest'}</span>
              </button>
            </div>

            {aiPriceSuggestion && (
              <div className="bg-white border-2 border-slate-900 p-2.5 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] text-xs font-bold text-slate-900">
                {aiPriceSuggestion}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                  {language === 'hi' ? 'प्रति घंटा किराया (₹/hr)' : 'Rate Per Hour (₹)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={pricePerHour}
                  onChange={(e) => setPricePerHour(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-green-700 font-black text-lg shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-900 mb-1">
                  {language === 'hi' ? 'गाड़ियों की संख्या (Slots)' : 'Total Spot Slots'}
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={totalSpots}
                  onChange={(e) => setTotalSpots(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-black text-lg shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Supported Vehicles */}
          <div>
            <label className="block text-xs font-black uppercase text-slate-900 mb-1.5">
              {language === 'hi' ? 'कौन सी गाड़ियां आ सकती हैं?' : 'Supported Vehicle Types'}
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'hatchback', label: 'Car / Hatchback' },
                { id: 'suv', label: 'SUV / Sedan' },
                { id: '2_wheeler', label: '2-Wheeler / Bike' },
                { id: 'ev_charge', label: '⚡ EV Charging Plug Available' },
              ].map((item) => {
                const isSel = selectedVehicles.includes(item.id as VehicleCategory);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleVehicle(item.id as VehicleCategory)}
                    className={`px-3 py-1.5 text-xs font-black border-2 border-slate-900 transition-all flex items-center space-x-1 ${
                      isSel
                        ? 'bg-yellow-400 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                        : 'bg-white text-slate-700 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-100'
                    }`}
                  >
                    {isSel && <Check className="w-3.5 h-3.5 text-slate-900 mr-1 stroke-[3]" />}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amenities */}
          <div>
            <label className="block text-xs font-black uppercase text-slate-900 mb-1.5">
              {language === 'hi' ? 'सुरक्षा व सुविधाएं' : 'Security & Amenities'}
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'cctv', label: '📹 CCTV Camera' },
                { id: 'gated', label: '🚪 Gated Property' },
                { id: 'covered_shade', label: '☂️ Covered Shade' },
                { id: 'ev_charger', label: '⚡ EV Plug Point' },
                { id: '24_7_access', label: '🕒 24x7 Entry' },
              ].map((item) => {
                const isSel = selectedAmenities.includes(item.id as Amenity);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleAmenity(item.id as Amenity)}
                    className={`px-3 py-1.5 text-xs font-black border-2 border-slate-900 transition-all flex items-center space-x-1 ${
                      isSel
                        ? 'bg-green-400 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                        : 'bg-white text-slate-700 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-100'
                    }`}
                  >
                    {isSel && <Check className="w-3.5 h-3.5 text-slate-900 mr-1 stroke-[3]" />}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-black text-sm uppercase border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center justify-center space-x-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <Sparkles className="w-5 h-5 text-slate-900" />
              <span>
                {language === 'hi'
                  ? 'मैप पर लिस्ट करें (+50 Karma Points)'
                  : 'Publish My Spot & Start Earning (+50 Karma)'}
              </span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
