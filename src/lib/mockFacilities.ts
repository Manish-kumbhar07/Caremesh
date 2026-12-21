export interface Facility {
  facilityId: string;
  name: string;
  distanceKm: number;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  capabilities: string[];
  beds: {
    total: number;
    occupied: number;
    staffed: number;
  };
  blood: {
    'A+': number;
    'B+': number;
    'O+': number;
    'O-': number;
    'AB+': number;
  };
  supplies: {
    oxygenCylinders: number;
    ventilators: number;
    ppeKits: number;
    insulin?: number;
    antibiotics?: number;
    ivFluids?: number;
  };
  updatedMinutesAgo: number;
  acceptingPatients: boolean;
  accessible?: boolean;
  accessNote?: string;
}

export const MOCK_FACILITIES: Facility[] = [
  {
    facilityId: 'fac-001',
    name: 'St. Martha’s Medical Centre',
    distanceKm: 1.4,
    address: 'Nrupathunga Road, Sampangi Rama Nagar, Bengaluru 560001',
    phone: '+91 80 2227 5081',
    lat: 12.9719,
    lng: 77.5872,
    capabilities: ['Emergency & Triage', 'Cardiac Care', 'Trauma Unit', 'ICU', 'CT / MRI'],
    beds: { total: 420, occupied: 368, staffed: 34 },
    blood: { 'A+': 18, 'B+': 24, 'O+': 31, 'O-': 6, 'AB+': 9 },
    supplies: { oxygenCylinders: 64, ventilators: 19, ppeKits: 420 },
    updatedMinutesAgo: 4,
    acceptingPatients: true,
  },
  {
    facilityId: 'fac-002',
    name: 'Victoria Government Hospital',
    distanceKm: 2.3,
    address: 'Fort Road, Kalasipalya, Bengaluru 560002',
    phone: '+91 80 2670 1150',
    lat: 12.9635,
    lng: 77.5736,
    capabilities: ['Emergency & Triage', 'Trauma Unit', 'Burns Ward', 'General ICU'],
    beds: { total: 650, occupied: 618, staffed: 0 },
    blood: { 'A+': 11, 'B+': 14, 'O+': 8, 'O-': 1, 'AB+': 4 },
    supplies: { oxygenCylinders: 28, ventilators: 7, ppeKits: 190 },
    updatedMinutesAgo: 12,
    acceptingPatients: false,
  },
  {
    facilityId: 'fac-003',
    name: 'Manipal Hospital, Old Airport Road',
    distanceKm: 3.1,
    address: '98 HAL Old Airport Road, Kodihalli, Bengaluru 560017',
    phone: '+91 80 2502 4444',
    lat: 12.9592,
    lng: 77.648,
    capabilities: ['Emergency & Triage', 'Cardiac Care', 'Neurology', 'Trauma Unit', 'Pediatric ICU'],
    beds: { total: 580, occupied: 492, staffed: 52 },
    blood: { 'A+': 29, 'B+': 35, 'O+': 42, 'O-': 11, 'AB+': 15 },
    supplies: { oxygenCylinders: 112, ventilators: 34, ppeKits: 860 },
    updatedMinutesAgo: 2,
    acceptingPatients: true,
  },
  {
    facilityId: 'fac-004',
    name: 'Bowring & Lady Curzon Hospital',
    distanceKm: 3.6,
    address: 'Shivaji Nagar, Lady Curzon Road, Bengaluru 560001',
    phone: '+91 80 2559 1362',
    lat: 12.9822,
    lng: 77.6038,
    capabilities: ['Emergency & Triage', 'Maternity', 'General Medicine', 'Dialysis'],
    beds: { total: 310, occupied: 294, staffed: 2 },
    blood: { 'A+': 8, 'B+': 12, 'O+': 14, 'O-': 2, 'AB+': 3 },
    supplies: { oxygenCylinders: 22, ventilators: 5, ppeKits: 145 },
    updatedMinutesAgo: 19,
    acceptingPatients: true,
  },
  {
    facilityId: 'fac-005',
    name: 'Fortis Hospital, Cunningham Road',
    distanceKm: 4.5,
    address: '14 Cunningham Road, Vasanth Nagar, Bengaluru 560052',
    phone: '+91 80 4199 4444',
    lat: 12.9896,
    lng: 77.5946,
    capabilities: ['Emergency & Triage', 'Cardiac Care', 'Cath Lab', 'ICU', 'Orthopedics'],
    beds: { total: 240, occupied: 201, staffed: 21 },
    blood: { 'A+': 14, 'B+': 16, 'O+': 20, 'O-': 4, 'AB+': 7 },
    supplies: { oxygenCylinders: 45, ventilators: 16, ppeKits: 310 },
    updatedMinutesAgo: 7,
    acceptingPatients: true,
  },
  {
    facilityId: 'fac-006',
    name: 'Sanjay Gandhi Trauma & Ortho Centre',
    distanceKm: 5.2,
    address: 'Byrasandra, Jayanagar East, Bengaluru 560011',
    phone: '+91 80 2656 4516',
    lat: 12.9378,
    lng: 77.5924,
    capabilities: ['Trauma Unit', 'Orthopedics', 'Spine Surgery', 'Emergency & Triage'],
    beds: { total: 300, occupied: 288, staffed: 0 },
    blood: { 'A+': 6, 'B+': 5, 'O+': 4, 'O-': 0, 'AB+': 2 },
    supplies: { oxygenCylinders: 0, ventilators: 3, ppeKits: 95 },
    updatedMinutesAgo: 26,
    acceptingPatients: false,
  },
  {
    facilityId: 'fac-007',
    name: 'Sakra World Hospital',
    distanceKm: 6.4,
    address: 'SY No 52/2 & 52/3, Devarabeesanahalli, Bengaluru 560103',
    phone: '+91 80 4969 4969',
    lat: 12.9296,
    lng: 77.6844,
    capabilities: ['Emergency & Triage', 'Cardiac Care', 'Neurology', 'Trauma Unit', 'Stroke Unit'],
    beds: { total: 350, occupied: 295, staffed: 29 },
    blood: { 'A+': 21, 'B+': 19, 'O+': 26, 'O-': 7, 'AB+': 10 },
    supplies: { oxygenCylinders: 78, ventilators: 24, ppeKits: 540 },
    updatedMinutesAgo: 5,
    acceptingPatients: true,
  },
  {
    facilityId: 'fac-008',
    name: 'Narayana Multispeciality Hospital',
    distanceKm: 8.1,
    address: '258/A Bommasandra Industrial Area, Hosur Road, Bengaluru 560099',
    phone: '+91 80 7122 2222',
    lat: 12.8112,
    lng: 77.6948,
    capabilities: ['Emergency & Triage', 'Cardiac Care', 'Transplant Unit', 'Pediatric ICU', 'CT / MRI'],
    beds: { total: 520, occupied: 446, staffed: 41 },
    blood: { 'A+': 32, 'B+': 28, 'O+': 37, 'O-': 9, 'AB+': 14 },
    supplies: { oxygenCylinders: 95, ventilators: 30, ppeKits: 720 },
    updatedMinutesAgo: 9,
    acceptingPatients: true,
  },
];
