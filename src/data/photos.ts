export interface PhotoWork {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  collectionId: string;
  category: string;
  image: string;
  client: string;
  year: string;
  location: string;
  camera: string;
  lens: string;
  aperture: string;
  shutter: string;
  iso: string;
  lighting: string;
  colorStory: string;
  featuredInHero: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isDarkroomPlate: boolean;
  likes: number;
  createdAt: number;
}

export interface StudioCollection {
  id: string;
  name: string;
  tagline: string;
  accentCode: string;
}

export interface StudioPackage {
  id: string;
  name: string;
  badge: string;
  price: string;
  turnaround: string;
  description: string;
  features: string[];
  featured: boolean;
}

export interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  inquiryType:
    | 'General Question'
    | 'Rates & Packages'
    | 'Event Coverage'
    | 'Brand Collaboration';
  message: string;
  status: 'new' | 'replied' | 'archived';
  adminNote: string;
  createdAt: number;
}

export interface BookingItem {
  id: string;
  refCode: string;
  name: string;
  email: string;
  phone: string;
  packageName: string;
  collectionFocus: string;
  shootDate: string;
  location: string;
  brief: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  adminNote: string;
  createdAt: number;
}

export interface StudioSettings {
  brandName: string;
  tagline: string;
  email: string;
  phone: string;
  instagram: string;
  locations: string;
  adminPin: string;
}

// Zero demo images: starts completely clean until photos are uploaded in Admin Studio
export const INITIAL_PHOTOS: PhotoWork[] = [];

export const DEFAULT_COLLECTIONS: StudioCollection[] = [
  {
    id: 'col-editorial',
    name: 'Editorial',
    tagline: 'High-contrast magazine spreads & conceptual studio direction',
    accentCode: 'COL-01',
  },
  {
    id: 'col-portraits',
    name: 'Portraits',
    tagline: 'Intimate medium-format character & monochrome studies',
    accentCode: 'COL-02',
  },
  {
    id: 'col-weddings',
    name: 'Weddings & Events',
    tagline: 'Timeless documentary storytelling & celebration frames',
    accentCode: 'COL-03',
  },
  {
    id: 'col-fashion',
    name: 'Fashion',
    tagline: 'Lookbooks, couture silhouettes, and sculptural strobe lighting',
    accentCode: 'COL-04',
  },
  {
    id: 'col-automotive',
    name: 'Automotive',
    tagline: 'Rolling motion, rain-slicked tarmac, and studio reflections',
    accentCode: 'COL-05',
  },
  {
    id: 'col-architecture',
    name: 'Architecture',
    tagline: 'Geometric daylight, spatial minimalism, and structural form',
    accentCode: 'COL-06',
  },
];

export const DEFAULT_SETTINGS: StudioSettings = {
  brandName: 'Jibrizy Photography',
  tagline: 'Turning raw light and shadow into timeless editorial imagery.',
  email: 'hello@jibrizyphotography.com',
  phone: '+1 (555) 234-8910',
  instagram: '@jibrizyphotography',
  locations: 'STUDIO // EDITORIAL // WORLDWIDE',
  adminPin: '2026',
};

export const STUDIO_PILLARS = [
  {
    code: '01 // OPTICS',
    title: 'Medium Format Clarity',
    description:
      'Every frame is captured with precision prime optics for extraordinary micro-contrast, tonal depth, and authentic skin fidelity.',
  },
  {
    code: '02 // COLOR LAB',
    title: 'Raw-to-Color Darkroom',
    description:
      'Custom optical LUT pipelines transform raw monochrome negatives into sculpted, gallery-grade cinema color.',
  },
  {
    code: '03 // MASTERING',
    title: 'Print & 8K Archival Delivery',
    description:
      'Live tethered client review on set paired with 16-bit museum archival TIFF, print, and social masters.',
  },
];

export const STUDIO_PROCESS = [
  {
    step: '01',
    tag: 'PRE-PRODUCTION',
    title: 'Visual Direction & Lighting Blueprint',
    duration: 'DAY 01–03',
    detail:
      'Moodboards, lens focal mapping, set geometry, and bespoke lighting diagrams crafted around your vision.',
  },
  {
    step: '02',
    tag: 'ON-SET CAPTURE',
    title: 'Tethered Studio Production',
    duration: 'SHOOT DAY',
    detail:
      'Real-time calibrated color monitoring on set so you approve framing, posing, and lighting live.',
  },
  {
    step: '03',
    tag: 'LASER DARKROOM',
    title: 'Editorial Retouch & Color Science',
    duration: 'DAY 05–08',
    detail:
      'Non-destructive frequency separation, optical contrast sculpting, and custom split-tone color grading.',
  },
  {
    step: '04',
    tag: 'FINAL ARCHIVE',
    title: 'Multi-Format Master Delivery',
    duration: 'DAY 10',
    detail:
      'Private encrypted delivery vault containing lossless archival prints and ultra-sharp digital masters.',
  },
];

export const DEFAULT_PACKAGES: StudioPackage[] = [
  {
    id: 'pkg-editorial',
    name: 'Editorial Portrait',
    badge: 'STUDIO SESSION',
    price: '$650',
    turnaround: '5-Day Delivery',
    description:
      'Precision studio portrait session crafted for artists, creators, couples, and personal lookbooks.',
    features: [
      '3-Hour Studio Stage Access',
      'Full Tethered Live Preview',
      '2 Bespoke Lighting & Backdrop Setups',
      '15 Master Retouched High-Res Plates',
      'Monochrome Halftone + Color Variants',
    ],
    featured: false,
  },
  {
    id: 'pkg-campaign',
    name: 'Commercial & Brand Shoot',
    badge: 'MOST REQUESTED',
    price: '$1,850',
    turnaround: '7-Day Delivery',
    description:
      'Full-scale brand campaign or fashion production engineered for standout visual impact across web and print.',
    features: [
      'Full-Day Production (8 Hours)',
      'Multi-Lighting Cinema Rig & Styling Prep',
      'Live Art Direction & Creative Review',
      '35 Gallery-Graded Campaign Masters',
      'Custom Color LUT & Print Proofing',
    ],
    featured: true,
  },
  {
    id: 'pkg-atelier',
    name: 'Signature Event & Bespoke',
    badge: 'CUSTOM COVERAGE',
    price: 'Custom',
    turnaround: 'Priority Vault',
    description:
      'Multi-location weddings, destination campaigns, or automotive shoots tailored around your timeline.',
    features: [
      'Multi-Location or Full-Weekend Coverage',
      'Second Shooter & Lighting Assistant',
      'Sneak Peek Express Selects in 48 Hours',
      '80+ Archival Print & Digital Masters',
      'Dedicated Private Online Gallery',
    ],
    featured: false,
  },
];
