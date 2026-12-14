export type PhotoCategory = 'Editorial' | 'Portrait' | 'Automotive' | 'Architecture';

export interface PhotoWork {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: PhotoCategory;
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
}

export const STUDIO_PHOTOS: PhotoWork[] = [
  {
    id: 'kroma-01',
    code: 'FRM-001',
    title: 'Chrome Gaze // Study I',
    subtitle: 'Translucent architectural eyewear under directional strobe',
    category: 'Editorial',
    image: '/images/photo-01.jpg',
    client: 'Aether Optics Paris',
    year: '2026',
    location: 'Studio A // Milan',
    camera: 'Hasselblad X2D 100C',
    lens: 'XCD 90mm f/2.5V',
    aperture: 'f/2.8',
    shutter: '1/250s',
    iso: '64',
    lighting: 'Twin Profoto Pro-11 + 150cm Parabolic Silver',
    colorStory: 'Neutral titanium highlights with cool silver-slate midtones.',
    featuredInHero: true,
  },
  {
    id: 'kroma-02',
    code: 'FRM-002',
    title: 'Obsidian Monolith',
    subtitle: 'Specular liquid-black visor sculpture',
    category: 'Portrait',
    image: '/images/photo-02.jpg',
    client: 'Vanguard Couture',
    year: '2026',
    location: 'Darkroom Stage 02',
    camera: 'Phase One XF IQ4',
    lens: 'Schneider 110mm LS',
    aperture: 'f/5.6',
    shutter: '1/400s',
    iso: '50',
    lighting: 'Dual vertical strip softboxes + black negative fill',
    colorStory: 'Deep crushed obsidian blacks carved by razor-sharp rim reflections.',
    featuredInHero: true,
  },
  {
    id: 'kroma-03',
    code: 'FRM-003',
    title: 'Brutalist Atrium',
    subtitle: 'Vertical geometric daylight cutting concrete haze',
    category: 'Architecture',
    image: '/images/photo-03.jpg',
    client: 'Kunsthalle Zurich',
    year: '2026',
    location: 'Zurich West',
    camera: 'Leica SL3',
    lens: 'APO-Summicron 35mm',
    aperture: 'f/4.0',
    shutter: '1/160s',
    iso: '100',
    lighting: 'Natural zenithal skylights + subtle atmospheric hazer',
    colorStory: 'High-contrast archival selenium silver monochrome grade.',
    featuredInHero: true,
  },
  {
    id: 'kroma-04',
    code: 'FRM-004',
    title: 'Acid Horizon Split',
    subtitle: 'Dual-gel lime and amber optical refraction portrait',
    category: 'Portrait',
    image: '/images/photo-04.jpg',
    client: 'Kroma Lab Originals',
    year: '2026',
    location: 'Studio B // Tokyo',
    camera: 'Hasselblad X2D 100C',
    lens: 'XCD 55mm f/2.5V',
    aperture: 'f/2.5',
    shutter: '1/320s',
    iso: '64',
    lighting: 'Cross-projected Acid Lime (#8CFF1A) & Warm Amber CTO gels',
    colorStory: 'Electric green laser split colliding against molten copper warmth.',
    featuredInHero: true,
  },
  {
    id: 'kroma-05',
    code: 'FRM-005',
    title: 'Apex Wet Asphalt',
    subtitle: 'Matte ceramic concept superbike on mirror rain tarmac',
    category: 'Automotive',
    image: '/images/photo-05.jpg',
    client: 'Volt Moto R&D',
    year: '2026',
    location: 'Proving Ground // Munich',
    camera: 'Phase One XF IQ4 150MP',
    lens: 'Schneider 80mm LS',
    aperture: 'f/8.0',
    shutter: '1/125s',
    iso: '50',
    lighting: 'Overhead 6x6m silk diffuser boom + low ground bounce',
    colorStory: 'Clinical matte ceramic whites balanced over wet carbon steel reflections.',
    featuredInHero: true,
  },
  {
    id: 'kroma-06',
    code: 'FRM-006',
    title: 'Iridescent Symmetry',
    subtitle: 'Macro beauty eyewear with lime-gold optical coating',
    category: 'Editorial',
    image: '/images/photo-06.jpg',
    client: 'Solstice Eyewear',
    year: '2026',
    location: 'Studio A // London',
    camera: 'Hasselblad X2D 100C',
    lens: 'XCD 120mm Macro',
    aperture: 'f/3.2',
    shutter: '1/200s',
    iso: '64',
    lighting: 'Horizontal linear LED tubes + axial ring specular fill',
    colorStory: 'Acid-lime reflective refraction paired with luminous editorial skin tones.',
    featuredInHero: true,
  },
  {
    id: 'kroma-07',
    code: 'FRM-007',
    title: 'Ultraviolet Profile',
    subtitle: 'Solar flare visor against electric magenta cyclorama',
    category: 'Editorial',
    image: '/images/photo-07.jpg',
    client: 'Vogue Futura Issue',
    year: '2026',
    location: 'Cyclorama 01 // Paris',
    camera: 'Hasselblad X2D 100C',
    lens: 'XCD 90mm f/2.5V',
    aperture: 'f/2.8',
    shutter: '1/250s',
    iso: '64',
    lighting: 'Magenta cyc wash + hard Fresnel edge key',
    colorStory: 'Saturated electric ultraviolet backdrop contrasting fiery amber visor gradient.',
    featuredInHero: true,
  },
  {
    id: 'kroma-08',
    code: 'FRM-008',
    title: 'Optical Prism // 90mm',
    subtitle: 'Brushed titanium optics under darkroom laser flares',
    category: 'Architecture',
    image: '/images/photo-08.jpg',
    client: 'Kroma Optical Systems',
    year: '2026',
    location: 'Optics Lab // Berlin',
    camera: 'Phase One IQ4',
    lens: 'Schneider 120mm Macro',
    aperture: 'f/11',
    shutter: '1.2s',
    iso: '50',
    lighting: 'Focused optical prism beams + micro-fiber spotlighting',
    colorStory: 'Emerald laser flare dispersing across raw machined titanium surfaces.',
    featuredInHero: false,
  },
];

export const STUDIO_PILLARS = [
  {
    code: '01 // OPTICS',
    title: '100MP Medium Format Capture',
    description:
      'Every frame is captured on Hasselblad and Phase One digital backs for unmatched micro-contrast, tonal depth, and skin fidelity.',
  },
  {
    code: '02 // COLOR LAB',
    title: 'Precision Raw-to-Color Grading',
    description:
      'Custom optical LUT pipelines transform flat monochrome negatives into sculpted, gallery-grade cinema color.',
  },
  {
    code: '03 // MASTERING',
    title: 'Print & 8K Archival Delivery',
    description:
      'Live tethered client review on set paired with 16-bit museum archival TIFF, billboard, and high-res digital masters.',
  },
];

export const STUDIO_PROCESS = [
  {
    step: '01',
    tag: 'PRE-PRODUCTION',
    title: 'Visual Direction & Lighting Blueprint',
    duration: 'DAY 01–03',
    detail:
      'Moodboards, lens focal mapping, set geometry, and bespoke gel/strobe lighting diagrams crafted around your campaign identity.',
  },
  {
    step: '02',
    tag: 'ON-SET CAPTURE',
    title: 'Tethered 100MP Studio Production',
    duration: 'SHOOT DAY',
    detail:
      'Real-time calibrated EIZO color monitoring on set so creative directors approve framing, posing, and micro-expressions live.',
  },
  {
    step: '03',
    tag: 'LASER DARKROOM',
    title: 'Editorial Retouch & Color Science',
    duration: 'DAY 05–08',
    detail:
      'Non-destructive frequency separation, optical contrast sculpting, and bespoke split-tone color grading built in 16-bit ProPhoto RGB.',
  },
  {
    step: '04',
    tag: 'FINAL ARCHIVE',
    title: 'Multi-Format Master Delivery',
    duration: 'DAY 10',
    detail:
      'Encrypted private client vault containing lossless archival TIFFs, CMYK print proofs, and ultra-crisp web/social crops.',
  },
];

export const STUDIO_PACKAGES = [
  {
    id: 'pkg-editorial',
    name: 'Editorial Portrait',
    badge: 'STUDIO SESSION',
    price: '$1,850',
    turnaround: '5-Day Delivery',
    description: 'Precision medium-format studio session tailored for artists, founders, and personal lookbooks.',
    features: [
      '4-Hour Studio Stage Access',
      'Hasselblad X2D 100C Tethered Shoot',
      '2 Bespoke Lighting & Gel Setups',
      '12 Master Retouched 16-bit Plates',
      'Monochrome Halftone + Color Variants',
    ],
    featured: false,
  },
  {
    id: 'pkg-campaign',
    name: 'Commercial Campaign',
    badge: 'MOST REQUESTED',
    price: '$4,600',
    turnaround: '7-Day Delivery',
    description: 'Full-scale brand campaign production engineered for eyewear, fashion, tech, and automotive launches.',
    features: [
      'Full-Day Production (10 Hours)',
      'Phase One 150MP + Cinema Optics',
      'Dedicated Lighting Director & Digi-Tech',
      '30 Gallery-Graded Campaign Masters',
      'Custom Color LUT & Print Proofing',
    ],
    featured: true,
  },
  {
    id: 'pkg-atelier',
    name: 'Full Production Atelier',
    badge: 'BESPOKE GLOBAL',
    price: 'Custom',
    turnaround: 'Priority Vault',
    description: 'Multi-day architectural, automotive rolling shot, or international editorial unit with full art direction.',
    features: [
      'Multi-Location or Brutalist Set Design',
      'Full Crew, Styling & Set Fabrication',
      'Unlimited Tethered Review Stations',
      '60+ Archival Print & Billboard Masters',
      'Exclusive Worldwide Commercial Licensing',
    ],
    featured: false,
  },
];
