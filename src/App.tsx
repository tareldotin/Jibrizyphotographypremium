import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import type { PhotoWork } from './data/photos';
import { useStudio } from './context/useStudio';
import { ApertureIntro } from './components/ApertureIntro';
import { StudioCursor } from './components/StudioCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeStrip } from './components/MarqueeStrip';
import { TrendingSection } from './components/TrendingSection';
import { CollectionsSection } from './components/CollectionsSection';
import { NewArrivalsSection } from './components/NewArrivalsSection';
import { PortfolioGallery } from './components/PortfolioGallery';
import { DarkroomLab } from './components/DarkroomLab';
import { StudioProcess } from './components/StudioProcess';
import { PricingTiers } from './components/PricingTiers';
import { EnquireSection } from './components/EnquireSection';
import { FooterSection } from './components/FooterSection';
import { PhotoLightbox } from './components/PhotoLightbox';
import { BookingModal } from './components/BookingModal';
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);

export function App() {
  const { photos, settings } = useStudio();
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoWork | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPresetPkg, setBookingPresetPkg] = useState<string | undefined>(undefined);
  const [bookingPresetNote, setBookingPresetNote] = useState<string | undefined>(undefined);
  const [adminOpen, setAdminOpen] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#admin'
  );

  // Sync page title dynamically when studio name changes in Admin
  useEffect(() => {
    document.title = `${settings.brandName} — Editorial, Portrait & Commercial Studio`;
  }, [settings.brandName]);

  // Keyboard shortcut Ctrl+Shift+A or #admin hash to open Pro Admin Studio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen((prev) => !prev);
      }
    };
    const onHash = () => {
      if (window.location.hash === '#admin') setAdminOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 0.001,
  });

  const heroPhotos = useMemo(() => {
    const marked = photos.filter((p) => p.featuredInHero);
    return marked.length > 0 ? marked : photos;
  }, [photos]);

  const openBooking = (presetPackage?: string, presetNote?: string) => {
    setBookingPresetPkg(presetPackage);
    setBookingPresetNote(presetNote);
    setBookingOpen(true);
  };

  const handleCommissionSimilar = (photo: PhotoWork) => {
    setSelectedPhoto(null);
    openBooking(
      undefined,
      `Interested in booking a shoot inspired by "${photo.title}" (${photo.code}).`
    );
  };

  const handleSelectCollection = (collectionName: string) => {
    setActiveCategory(collectionName);
    const el = document.getElementById('portfolio');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#050507] text-white selection:bg-[#8CFF1A]/30 selection:text-[#D8FF9C]">
      <ApertureIntro />

      {/* Top laser scroll progress hairline */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#8CFF1A]/60 via-[#DCFFB0] to-[#8CFF1A] z-[70] shadow-[0_0_12px_#8CFF1A]"
      />

      <StudioCursor />

      <Navbar
        onOpenBooking={(pkg) => openBooking(pkg)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main>
        <HeroSection
          photos={heroPhotos}
          onSelectPhoto={setSelectedPhoto}
          onOpenBooking={(pkg) => openBooking(pkg)}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <MarqueeStrip />

        <TrendingSection
          onSelectPhoto={setSelectedPhoto}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <CollectionsSection onSelectCollection={handleSelectCollection} />

        <NewArrivalsSection
          onSelectPhoto={setSelectedPhoto}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <PortfolioGallery
          activeCategory={activeCategory}
          onChangeCategory={setActiveCategory}
          onSelectPhoto={setSelectedPhoto}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <DarkroomLab onOpenAdmin={() => setAdminOpen(true)} />

        <StudioProcess />

        <PricingTiers onSelectPackage={(pkgName) => openBooking(pkgName)} />

        <EnquireSection onOpenBooking={() => openBooking()} />
      </main>

      <FooterSection
        onOpenBooking={(pkg) => openBooking(pkg)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <PhotoLightbox
        photo={selectedPhoto}
        photos={photos}
        onClose={() => setSelectedPhoto(null)}
        onSelectPhoto={setSelectedPhoto}
        onCommissionSimilar={handleCommissionSimilar}
      />

      <BookingModal
        isOpen={bookingOpen}
        presetPackage={bookingPresetPkg}
        presetNote={bookingPresetNote}
        onClose={() => setBookingOpen(false)}
      />

      <Suspense fallback={null}>
        <AdminPanel isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
      </Suspense>
    </div>
  );
}

export default App;
