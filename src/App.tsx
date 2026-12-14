import { useMemo, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { type PhotoWork, STUDIO_PHOTOS } from './data/photos';
import { ApertureIntro } from './components/ApertureIntro';
import { StudioCursor } from './components/StudioCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeStrip } from './components/MarqueeStrip';
import { PortfolioGallery } from './components/PortfolioGallery';
import { DarkroomLab } from './components/DarkroomLab';
import { StudioProcess } from './components/StudioProcess';
import { PricingTiers } from './components/PricingTiers';
import { FooterSection } from './components/FooterSection';
import { PhotoLightbox } from './components/PhotoLightbox';
import { BookingModal } from './components/BookingModal';

export function App() {
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoWork | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPresetPkg, setBookingPresetPkg] = useState<string | undefined>(undefined);
  const [bookingPresetNote, setBookingPresetNote] = useState<string | undefined>(undefined);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 0.001,
  });

  const heroPhotos = useMemo(
    () => STUDIO_PHOTOS.filter((p) => p.featuredInHero),
    []
  );

  const darkroomPlates = useMemo(
    () => [
      {
        id: 'plate-studio',
        label: '01 // Studio Atelier Wide',
        image: '/images/studio-wide.jpg',
        specs: 'HASSELBLAD X2D • 38MM F/2.5 • ISO 64 • PARABOLIC STROBE',
      },
      {
        id: 'plate-moto',
        label: '02 // Apex Wet Asphalt',
        image: '/images/photo-05.jpg',
        specs: 'PHASE ONE IQ4 150MP • 80MM LS • F/8.0 • OVERCAST SILK',
      },
      {
        id: 'plate-neon',
        label: '03 // Acid Horizon Split',
        image: '/images/photo-04.jpg',
        specs: 'HASSELBLAD X2D • 55MM F/2.5 • DUAL GEL LIME/AMBER',
      },
    ],
    []
  );

  const openBooking = (presetPackage?: string, presetNote?: string) => {
    setBookingPresetPkg(presetPackage);
    setBookingPresetNote(presetNote);
    setBookingOpen(true);
  };

  const handleCommissionSimilar = (photo: PhotoWork) => {
    setSelectedPhoto(null);
    openBooking(
      'Commercial Campaign',
      `Interested in commissioning a shoot inspired by "${photo.title}" (${photo.code}) — ${photo.lighting}.`
    );
  };

  return (
    <div className="relative min-h-screen bg-[#050507] text-white selection:bg-[#8CFF1A]/30 selection:text-[#D8FF9C]">
      {/* Opening camera shutter calibration */}
      <ApertureIntro />

      {/* Top laser scroll progress hairline */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#8CFF1A]/60 via-[#DCFFB0] to-[#8CFF1A] z-[70] shadow-[0_0_12px_#8CFF1A]"
      />

      {/* Custom kinetic darkroom crosshair cursor on desktop */}
      <StudioCursor />

      {/* Floating glass header */}
      <Navbar onOpenBooking={(pkg) => openBooking(pkg)} />

      <main>
        {/* Hero with 3D Curved Laser Scanner (Halftone Left -> Color Right) */}
        <HeroSection
          photos={heroPhotos}
          onSelectPhoto={setSelectedPhoto}
          onOpenBooking={(pkg) => openBooking(pkg)}
        />

        {/* Infinite monochrome studio hardware strip */}
        <MarqueeStrip />

        {/* Filterable Animated Portfolio Grid */}
        <PortfolioGallery
          photos={STUDIO_PHOTOS}
          onSelectPhoto={setSelectedPhoto}
        />

        {/* Interactive Draggable Laser Comparator Darkroom Lab */}
        <DarkroomLab plates={darkroomPlates} />

        {/* Scroll-linked 4-stage Production Timeline */}
        <StudioProcess />

        {/* Spotlight-border Commission Tiers */}
        <PricingTiers onSelectPackage={(pkgName) => openBooking(pkgName)} />
      </main>

      <FooterSection onOpenBooking={(pkg) => openBooking(pkg)} />

      {/* Interactive EXIF + Halftone/Color Lightbox */}
      <PhotoLightbox
        photo={selectedPhoto}
        photos={STUDIO_PHOTOS}
        onClose={() => setSelectedPhoto(null)}
        onSelectPhoto={setSelectedPhoto}
        onCommissionSimilar={handleCommissionSimilar}
      />

      {/* Interactive Commission Booking Modal */}
      <BookingModal
        isOpen={bookingOpen}
        presetPackage={bookingPresetPkg}
        presetNote={bookingPresetNote}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}

export default App;
