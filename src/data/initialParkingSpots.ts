import { ParkingSpot } from '../types';

export const initialParkingSpots: ParkingSpot[] = [
  {
    id: 'spot-gzb-rdc-01',
    title: 'RDC Commercial Hub Multi-Level & Street',
    titleHi: 'RDC कमर्शियल हब मल्टी-लेवल व स्ट्रीट पार्किंग',
    address: 'Near Gour Central Mall, Raj Nagar District Centre, Ghaziabad',
    locality: 'RDC Raj Nagar',
    city: 'Ghaziabad',
    coordinates: { lat: 28.6752, lng: 77.4382 },
    spotType: 'public_paid',
    totalSpots: 120,
    vacantSpots: 18,
    pricePerHour: 30,
    vehicleTypes: ['2_wheeler', 'hatchback', 'suv', 'ev_charge'],
    amenities: ['cctv', 'security_guard', 'ev_charger', 'valet'],
    lastUpdated: new Date(Date.now() - 5 * 60000).toISOString(),
    verifiedCount: 42,
    rating: 4.5,
    images: [
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Official municipal parking zone right in the heart of RDC commercial complex with active CCTV and security.',
    descriptionHi: 'RDC कमर्शियल कॉम्प्लेक्स के बीचों-बीच सुरक्षा गार्ड व सीसीटीवी कैमरे से लैस पार्किंग स्थल।',
    operatingHours: '08:00 AM - 11:00 PM',
    reports: [
      {
        id: 'rep-1',
        timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
        status: 'moderate',
        vacantCountEstimate: 18,
        reporterName: 'Amit Sharma (RDC Local)',
        notes: 'Lower basement has plenty 2-wheeler space, upper deck is half full.',
        upvotes: 12
      }
    ]
  },
  {
    id: 'spot-gzb-indirapuram-host-01',
    title: 'Sharma Ji Private Driveway & Gated Spot',
    titleHi: 'शर्मा जी प्राइवेट ड्राइववे व गेटेड पार्किंग',
    address: 'Plot 412, Ahinsa Khand 2, Near Habitat Centre, Indirapuram, Ghaziabad',
    locality: 'Indirapuram',
    city: 'Ghaziabad',
    coordinates: { lat: 28.6415, lng: 77.3725 },
    spotType: 'private_host',
    totalSpots: 3,
    vacantSpots: 2,
    pricePerHour: 25,
    vehicleTypes: ['hatchback', 'suv', 'ev_charge'],
    amenities: ['cctv', 'gated', 'covered_shade', 'ev_charger', '24_7_access'],
    hostInfo: {
      name: 'Rajesh Sharma',
      phone: '+91 98712 34567',
      houseNumber: '412',
      isVerifiedHost: true,
      upiId: 'rajesh.sharma@upi'
    },
    lastUpdated: new Date(Date.now() - 12 * 60000).toISOString(),
    verifiedCount: 89,
    rating: 4.9,
    reviewsCount: 18,
    reviews: [
      {
        id: 'rev-1',
        spotId: 'spot-gzb-indirapuram-host-01',
        reviewerName: 'Vikram Ahuja',
        rating: 5,
        comment: 'Very polite host. Gate was opened immediately upon arrival. Safe gated spot.',
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
      },
      {
        id: 'rev-2',
        spotId: 'spot-gzb-indirapuram-host-01',
        reviewerName: 'Rohit Kumar',
        rating: 5,
        comment: 'EV charging worked smoothly. Highly recommended private host in Indirapuram!',
        createdAt: new Date(Date.now() - 5 * 86400000).toISOString()
      }
    ],
    images: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Private 15ft wide paved driveway outside house with night security shade & 15A slow EV socket. Safe for long term or market visit.',
    descriptionHi: 'घर के बाहर 15 फीट चौड़ी पक्की ढकी हुई पार्किंग। रात की गार्ड सिक्योरिटी व 15A EV चार्जिंग सॉकेट भी उपलब्ध।',
    operatingHours: '24/7 Open',
    reports: [
      {
        id: 'rep-2',
        timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
        status: 'empty',
        vacantCountEstimate: 2,
        reporterName: 'Vikas Gupta',
        notes: 'Owner is very polite, opened gate instantly on call.',
        upvotes: 24
      }
    ]
  },
  {
    id: 'spot-gzb-vaishali-metro',
    title: 'Vaishali Metro Station DMRC Official Parking',
    titleHi: 'वैशाली मेट्रो स्टेशन DMRC पार्किंग',
    address: 'Sector 4, Vaishali Metro Station Gate No. 2, Ghaziabad',
    locality: 'Vaishali',
    city: 'Ghaziabad',
    coordinates: { lat: 28.6498, lng: 77.3402 },
    spotType: 'public_paid',
    totalSpots: 350,
    vacantSpots: 42,
    pricePerHour: 20,
    vehicleTypes: ['2_wheeler', 'hatchback', 'suv'],
    amenities: ['cctv', 'security_guard'],
    lastUpdated: new Date(Date.now() - 3 * 60000).toISOString(),
    verifiedCount: 150,
    rating: 4.2,
    images: [
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'DMRC authorized parking for daily commuters to Delhi. Fast turnover during rush hours.',
    descriptionHi: 'दिल्ली यात्रियों के लिए DMRC अधिकृत सुरक्षित पार्किंग स्थल।',
    operatingHours: '05:30 AM - 11:30 PM',
    reports: [
      {
        id: 'rep-3',
        timestamp: new Date(Date.now() - 3 * 60000).toISOString(),
        status: 'moderate',
        vacantCountEstimate: 42,
        reporterName: 'Priya Saxena',
        notes: 'Two wheeler section is fast filling up, car slots available near gate 2.',
        upvotes: 18
      }
    ]
  },
  {
    id: 'spot-gzb-rajnagar-ext',
    title: 'VVIP Address Roadside Open Spot (Crowdsourced)',
    titleHi: 'VVIP एड्रेस रोडसाइड फ्री स्पॉट (क्राउड-सोर्स्ड)',
    address: 'Near VVIP Style Mall, Raj Nagar Extension, Ghaziabad',
    locality: 'Raj Nagar Extension',
    city: 'Ghaziabad',
    coordinates: { lat: 28.7055, lng: 77.4425 },
    spotType: 'crowdsourced_free',
    totalSpots: 25,
    vacantSpots: 12,
    pricePerHour: 0,
    vehicleTypes: ['2_wheeler', 'hatchback', 'suv'],
    amenities: ['24_7_access'],
    lastUpdated: new Date(Date.now() - 18 * 60000).toISOString(),
    verifiedCount: 31,
    rating: 4.1,
    images: [
      'https://images.unsplash.com/photo-1470224114660-3f6686c562eb?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Wide service lane parking next to commercial shops. Free for public, no towing zone.',
    descriptionHi: 'सर्विस लेन में निशुल्क पार्किंग। दुकानों के ठीक सामने, नो-टोइंग जोन।',
    operatingHours: '24 Hours Free',
    reports: [
      {
        id: 'rep-4',
        timestamp: new Date(Date.now() - 18 * 60000).toISOString(),
        status: 'empty',
        vacantCountEstimate: 12,
        reporterName: 'Sunil Verma',
        notes: 'Good space open right now near tea stall.',
        upvotes: 9
      }
    ]
  },
  {
    id: 'spot-delhi-cp-inner',
    title: 'Connaught Place Block F Underground Parking',
    titleHi: 'कनॉट प्लेस ब्लॉक F अंडरग्राउंड पार्किंग',
    address: 'Inner Circle Block F, Connaught Place, New Delhi',
    locality: 'Connaught Place',
    city: 'Delhi',
    coordinates: { lat: 28.6318, lng: 77.2172 },
    spotType: 'public_paid',
    totalSpots: 200,
    vacantSpots: 14,
    pricePerHour: 50,
    vehicleTypes: ['2_wheeler', 'hatchback', 'suv', 'ev_charge'],
    amenities: ['cctv', 'security_guard', 'ev_charger', 'valet'],
    lastUpdated: new Date(Date.now() - 2 * 60000).toISOString(),
    verifiedCount: 230,
    rating: 4.6,
    images: [
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Automated NDMC underground parking near Palika Bazaar with EV fast charging bays.',
    descriptionHi: 'पालिका बाजार के पास एनडीएमसी ऑटोमेटेड अंडरग्राउंड पार्किंग। ईवी फास्ट चार्जर उपलब्ध।',
    operatingHours: '07:00 AM - 12:00 Midnight',
    reports: [
      {
        id: 'rep-5',
        timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
        status: 'full',
        vacantCountEstimate: 14,
        reporterName: 'Karan Mehra',
        notes: 'Heavy crowd on weekends. Only 14 car spots open on B2 level!',
        upvotes: 45
      }
    ]
  },
  {
    id: 'spot-delhi-lajpat-host',
    title: 'Verma Kothi Private Front Yard (Lajpat Nagar 2)',
    titleHi: 'वर्मा कोठी फ्रंट यार्ड पार्किंग (लाजपत नगर 2)',
    address: 'K-24, Central Market Back Lane, Lajpat Nagar II, New Delhi',
    locality: 'Lajpat Nagar',
    city: 'Delhi',
    coordinates: { lat: 28.5682, lng: 77.2425 },
    spotType: 'private_host',
    totalSpots: 2,
    vacantSpots: 1,
    pricePerHour: 40,
    vehicleTypes: ['hatchback', 'suv'],
    amenities: ['cctv', 'gated', 'covered_shade', 'security_guard'],
    hostInfo: {
      name: 'Anil Verma',
      phone: '+91 98111 87654',
      houseNumber: 'K-24',
      isVerifiedHost: true,
      upiId: 'vermakothi@upi'
    },
    lastUpdated: new Date(Date.now() - 15 * 60000).toISOString(),
    verifiedCount: 64,
    rating: 4.8,
    images: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Avoid Central Market towing! Park safely inside gated kothi courtyard 100 meters from main shopping lane.',
    descriptionHi: 'लाजपत नगर सेंट्रल मार्केट में टोइंग से बचें! मार्केट से 100 मीटर दूर गेटेड कोठी परिसर में पार्क करें।',
    operatingHours: '09:00 AM - 10:00 PM',
    reports: []
  },
  {
    id: 'spot-noida-sec18',
    title: 'DLF Mall of India & Sec 18 Multi-Level Parking',
    titleHi: 'डीएलएफ मॉल ऑफ इंडिया व से. 18 मल्टी-लेवल',
    address: 'Sector 18 Market, Near Wave Silver Tower, Noida',
    locality: 'Sector 18',
    city: 'Noida',
    coordinates: { lat: 28.5712, lng: 77.3265 },
    spotType: 'public_paid',
    totalSpots: 800,
    vacantSpots: 140,
    pricePerHour: 35,
    vehicleTypes: ['2_wheeler', 'hatchback', 'suv', 'ev_charge'],
    amenities: ['cctv', 'security_guard', 'ev_charger', 'valet'],
    lastUpdated: new Date(Date.now() - 7 * 60000).toISOString(),
    verifiedCount: 310,
    rating: 4.7,
    images: [
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Huge multi-level facility in Sector 18. Digital slot guidance display on each floor.',
    descriptionHi: 'सेक्टर 18 का विशाल बहुमंजिला पार्किंग स्थल। प्रत्येक तल पर खाली स्लॉट डिस्प्ले।',
    operatingHours: '08:00 AM - 11:30 PM',
    reports: []
  },
  {
    id: 'spot-noida-sec62-host',
    title: 'Tech Park Adjacent Villa Spot (Sec 62)',
    titleHi: 'टेक पार्क के निकट विला प्राइवेट पार्किंग (से. 62)',
    address: 'B-88, Sector 62, Near Fortis Hospital & Stellar IT Park, Noida',
    locality: 'Sector 62',
    city: 'Noida',
    coordinates: { lat: 28.6285, lng: 77.3675 },
    spotType: 'private_host',
    totalSpots: 4,
    vacantSpots: 3,
    pricePerHour: 20,
    vehicleTypes: ['2_wheeler', 'hatchback', 'suv', 'ev_charge'],
    amenities: ['cctv', 'gated', 'ev_charger', '24_7_access'],
    hostInfo: {
      name: 'Ritu Chaudhary',
      phone: '+91 99530 12345',
      houseNumber: 'B-88',
      isVerifiedHost: true,
      upiId: 'rituch@upi'
    },
    lastUpdated: new Date(Date.now() - 10 * 60000).toISOString(),
    verifiedCount: 47,
    rating: 4.9,
    images: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Ideal for IT employees & hospital visitors. High speed EV charging available upon request.',
    descriptionHi: 'आईटी प्रोफेशनल्स व हॉस्पिटल आगंतुकों के लिए उत्तम। रिक्वेस्ट पर फास्ट ईवी चार्जर सुविधा।',
    operatingHours: '24/7 Open',
    reports: []
  },
  {
    id: 'spot-ggn-cyberhub',
    title: 'DLF Cyber City Building 10 Parking Basement',
    titleHi: 'डीएलएफ साइबर सिटी बिल्डिंग 10 पार्किंग बेसमेंट',
    address: 'DLF Cyber City, Phase 2, NH 8, Gurgaon',
    locality: 'Cyber Hub',
    city: 'Gurgaon',
    coordinates: { lat: 28.4955, lng: 77.0885 },
    spotType: 'public_paid',
    totalSpots: 500,
    vacantSpots: 65,
    pricePerHour: 60,
    vehicleTypes: ['2_wheeler', 'hatchback', 'suv', 'ev_charge'],
    amenities: ['cctv', 'security_guard', 'ev_charger', 'valet', 'covered_shade'],
    lastUpdated: new Date(Date.now() - 1 * 60000).toISOString(),
    verifiedCount: 180,
    rating: 4.6,
    images: [
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Corporate grade multi-tier parking right next to Cyber Hub restaurants and rapid metro.',
    descriptionHi: 'साइबर हब रेस्टोरेंट्स और रैपिड मेट्रो के ठीक पास कॉर्पोरेट ग्रेड पार्किंग।',
    operatingHours: '24/7 Open',
    reports: []
  }
];
