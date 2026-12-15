export const mockTrucks = [
  {
    _id: 'trk-001',
    registrationNumber: 'XX 00 AB 1001',
    type: 'Mini Truck (Tata Ace)',
    category: 'Mini Truck',
    capacityTons: 0.75,
    dimensions: { lengthFt: 7, widthFt: 4.5, heightFt: 4.5 },
    status: 'Available',
    ownership: 'Owned',
    images: ['/images/trucks/mini-truck.svg', '/images/trucks/hero-truck.svg'],
    bestFor: 'Local city deliveries, small shop stock, furniture & appliances',
  },
  {
    _id: 'trk-002',
    registrationNumber: 'XX 00 AB 1002',
    type: 'Pickup (Mahindra Bolero)',
    category: 'Pickup',
    capacityTons: 1.5,
    dimensions: { lengthFt: 8, widthFt: 5, heightFt: 5 },
    status: 'Available',
    ownership: 'Owned',
    images: ['/images/trucks/pickup.svg', '/images/trucks/hero-truck.svg'],
    bestFor: 'Intra-city & nearby highway commercial parcels and hardware',
  },
  {
    _id: 'trk-003',
    registrationNumber: 'XX 00 AB 1003',
    type: 'LCV (Eicher 14ft)',
    category: 'LCV',
    capacityTons: 4,
    dimensions: { lengthFt: 14, widthFt: 6, heightFt: 6 },
    status: 'Unavailable',
    ownership: 'Attached',
    images: ['/images/trucks/lcv.svg', '/images/trucks/hero-truck.svg'],
    bestFor: 'Interstate FMCG, boxed electronics, and wholesale distribution',
  },
  {
    _id: 'trk-004',
    registrationNumber: 'XX 00 AB 1004',
    type: 'Open Body Truck 17ft',
    category: 'Open Body',
    capacityTons: 7,
    dimensions: { lengthFt: 17, widthFt: 7, heightFt: 6 },
    status: 'Available',
    ownership: 'Owned',
    images: ['/images/trucks/open-body.svg', '/images/trucks/hero-truck.svg'],
    bestFor: 'Construction material, machinery, timber, and industrial pallets',
  },
  {
    _id: 'trk-005',
    registrationNumber: 'XX 00 AB 1005',
    type: 'Container 20ft',
    category: 'Container',
    capacityTons: 10,
    dimensions: { lengthFt: 20, widthFt: 7.5, heightFt: 8 },
    status: 'Available',
    ownership: 'Attached',
    images: ['/images/trucks/container.svg', '/images/trucks/hero-truck.svg'],
    bestFor: 'Weather-protected long-haul cargo, pharma, and high-value retail',
  },
  {
    _id: 'trk-006',
    registrationNumber: 'XX 00 AB 1006',
    type: 'Trailer 32ft',
    category: 'Trailer',
    capacityTons: 18,
    dimensions: { lengthFt: 32, widthFt: 8, heightFt: 8 },
    status: 'Unavailable',
    ownership: 'Attached',
    images: ['/images/trucks/trailer.svg', '/images/trucks/hero-truck.svg'],
    bestFor: 'Heavy industrial equipment, bulk factory raw materials, FTL',
  },
];

export const mockShipments = {
  TRK2026001: {
    trackingId: 'TRK2026001',
    status: 'In Transit',
    pickupCity: 'Ahmedabad',
    deliveryCity: 'Mumbai',
    truckType: 'Container 20ft',
    driverName: 'Rajesh',
    driverPhoneMasked: '+91 98*** **210',
    history: [
      {
        status: 'Booking Confirmed',
        note: 'Quote approved and booking confirmed with dispatch desk.',
        at: '2026-01-10T10:00:00+05:30',
      },
      {
        status: 'Truck Assigned',
        note: 'Container 20ft assigned and driver details shared.',
        at: '2026-01-10T14:00:00+05:30',
      },
      {
        status: 'Goods Picked Up',
        note: 'Cargo loaded and sealed at pickup warehouse.',
        at: '2026-01-11T09:00:00+05:30',
      },
      {
        status: 'In Transit',
        note: 'Crossed Surat checkpoint on NH-48. On schedule.',
        at: '2026-01-11T15:30:00+05:30',
      },
    ],
  },
};

export const mockTestimonials = [
  {
    id: 1,
    quote: 'Time par delivery mili, maal bilkul safe tha.',
    author: 'Rakesh S.',
    role: 'Furniture Trader',
  },
  {
    id: 2,
    quote: 'Rate transparent the, koi hidden charge nahi.',
    author: 'Meena P.',
    role: 'Retail Store Owner',
  },
  {
    id: 3,
    quote: 'Har baar bharosemand service.',
    author: 'Anil K.',
    role: 'Factory Owner',
  },
];

export const mockFaqs = [
  {
    question: 'Quote kaise milega?',
    answer:
      'Enquiry bhejne ke baad hamari team call ya WhatsApp par transparent rate batayegi.',
  },
  {
    question: 'Kya advance payment dena padta hai?',
    answer:
      'Quote confirm hone ke baad hi; payment terms booking ke time clearly bataye jayenge.',
  },
  {
    question: 'Kaun si goods allowed hain?',
    answer:
      'Aam commercial aur industrial goods transport kiye jaate hain. Hazardous items ke liye booking se pehle team se baat karein.',
  },
  {
    question: 'Kya all India service hai?',
    answer:
      'Haan, hum All India transport service dete hain, aur selected major routes par priority dispatch milta hai.',
  },
  {
    question: 'Tracking kaise karein?',
    answer:
      'Apne Tracking ID (e.g. TRK2026001) ke saath /track page par shipment ka current status dekh sakte ho.',
  },
  {
    question: 'Goods ka insurance?',
    answer:
      'Optional goods insurance available hai. Enquiry ke waqt hamari team se coverage details le sakte hain.',
  },
];

export const mockServices = [
  {
    id: 'local',
    title: 'Local Transport',
    description:
      'Fast intra-city pickup and drop for shops, warehouses, and distributors using mini trucks and pickups.',
    bestFor: 'Same-day city deliveries, furniture & retail restocking',
    iconName: 'MapPin',
  },
  {
    id: 'interstate',
    title: 'Interstate Transport',
    description:
      'Reliable state-to-state highway movement across India with experienced drivers and timely dispatch.',
    bestFor: 'Long-distance B2B shipments & regional distribution',
    iconName: 'Route',
  },
  {
    id: 'ftl',
    title: 'Full Truck Load (FTL)',
    description:
      'Dedicated truck exclusively for your cargo — direct point-to-point transit with zero intermediate handling.',
    bestFor: 'Bulk consignments, factory dispatches & urgent deliveries',
    iconName: 'Truck',
  },
  {
    id: 'ptl',
    title: 'Part Truck Load (PTL)',
    description:
      'Cost-effective shared truck space when your load does not need a full vehicle, billed fairly by weight/volume.',
    bestFor: 'Medium parcels, cartons & regular trader shipments',
    iconName: 'Boxes',
  },
  {
    id: 'commercial',
    title: 'Commercial Goods Delivery',
    description:
      'Safe handling for FMCG, electronics, textiles, and wholesale market goods in covered containers and LCVs.',
    bestFor: 'Wholesalers, retailers & e-commerce stock movement',
    iconName: 'PackageCheck',
  },
  {
    id: 'industrial',
    title: 'Industrial Goods Transport',
    description:
      'Heavy-duty open body trucks and 32ft trailers built for machinery, raw materials, and plant equipment.',
    bestFor: 'Factories, construction sites & heavy engineering',
    iconName: 'Factory',
  },
];

export const mockTeam = [
  {
    name: 'Tilak Sharma',
    role: 'Founder & Operations Head',
    experience: '15+ years in All-India Road Freight',
  },
  {
    name: 'Vikram Patel',
    role: 'Fleet & Partner Relations',
    experience: 'Manages owned & attached truck network',
  },
  {
    name: 'Suresh Verma',
    role: 'Dispatch & Customer Support',
    experience: '24x7 route coordination & tracking updates',
  },
];
