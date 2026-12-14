import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, CheckCircle2, MapPin, Phone, Sparkles, X } from 'lucide-react';
import { useStudio } from '../context/useStudio';

interface BookingModalProps {
  isOpen: boolean;
  presetPackage?: string;
  presetNote?: string;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  presetPackage,
  presetNote,
  onClose,
}) => {
  const { packages, collections, settings, submitBooking } = useStudio();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPkg, setSelectedPkg] = useState(
    presetPackage || packages[1]?.name || packages[0]?.name || 'Editorial Portrait'
  );
  const [collectionFocus, setCollectionFocus] = useState(
    collections[0]?.name || 'Editorial'
  );
  const [shootDate, setShootDate] = useState('');
  const [location, setLocation] = useState('');
  const [brief, setBrief] = useState(presetNote || '');
  const [refCode, setRefCode] = useState<string | null>(null);

  const [prevPresetPkg, setPrevPresetPkg] = useState(presetPackage);
  if (presetPackage !== prevPresetPkg) {
    setPrevPresetPkg(presetPackage);
    if (presetPackage) setSelectedPkg(presetPackage);
  }

  const [prevPresetNote, setPrevPresetNote] = useState(presetNote);
  if (presetNote !== prevPresetNote) {
    setPrevPresetNote(presetNote);
    if (presetNote !== undefined) setBrief(presetNote);
  }

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const saved = await submitBooking({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      packageName: selectedPkg,
      collectionFocus,
      shootDate,
      location: location.trim() || 'Studio Stage',
      brief: brief.trim(),
    });
    setRefCode(saved.refCode);
  };

  const resetAndClose = () => {
    setRefCode(null);
    setName('');
    setEmail('');
    setPhone('');
    setShootDate('');
    setLocation('');
    setBrief('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={resetAndClose}
          className="fixed inset-0 z-[85] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl rounded-3xl bg-[#0a0c10] border border-white/14 p-6 sm:p-8 shadow-[0_32px_100px_rgba(0,0,0,0.95)] overflow-y-auto max-h-[92vh]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-40 rounded-full blur-[70px] bg-[#8CFF1A]/20"
            />

            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close booking dialog"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/[0.04] border border-white/12 text-white/70 hover:text-white hover:border-[#8CFF1A]/60 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {refCode === null ? (
              <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.22em] text-[#8CFF1A] uppercase">
                    <Sparkles className="w-3 h-3" />
                    <span>Book Shoot // {settings.brandName}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-medium text-white tracking-tight">
                    Reserve Your Photography Session
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#8B909A]">
                    Select your package, shoot style, and preferred date. Bookings log straight into our studio calendar.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.16em] text-white/55 uppercase mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.16em] text-white/55 uppercase mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.16em] text-white/55 uppercase mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555..."
                        className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.16em] text-white/55 uppercase mb-1.5">
                      Session Package
                    </label>
                    <select
                      value={selectedPkg}
                      onChange={(e) => setSelectedPkg(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#101318] border border-white/12 text-sm text-white focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                    >
                      {packages.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name} ({p.price})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.16em] text-white/55 uppercase mb-1.5">
                      Collection Style
                    </label>
                    <select
                      value={collectionFocus}
                      onChange={(e) => setCollectionFocus(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#101318] border border-white/12 text-sm text-white focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                    >
                      {collections.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.16em] text-white/55 uppercase mb-1.5">
                      Preferred Shoot Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-3.5 h-3.5 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="date"
                        value={shootDate}
                        onChange={(e) => setShootDate(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white focus:outline-none focus:border-[#8CFF1A]/70 transition-colors [color-scheme:dark]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.16em] text-white/55 uppercase mb-1.5">
                      Shoot Location
                    </label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Studio Stage / Outdoor / City"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-mono-tech text-[10px] tracking-[0.16em] text-white/55 uppercase mb-1.5">
                    Creative Brief &amp; Shot List
                  </label>
                  <textarea
                    rows={3}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="Lookbook mood, outfit changes, deliverables, references..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]/70 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#8CFF1A] hover:bg-[#a3ff45] text-black text-sm font-medium flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(140,255,26,0.35)] transition-all cursor-pointer"
                >
                  <span>Confirm Shoot Booking</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 py-10 text-center space-y-4"
              >
                <div className="w-14 h-14 mx-auto rounded-full bg-[#8CFF1A]/15 border border-[#8CFF1A]/50 flex items-center justify-center shadow-[0_0_32px_rgba(140,255,26,0.35)]">
                  <CheckCircle2 className="w-7 h-7 text-[#8CFF1A]" />
                </div>
                <div className="font-mono-tech text-[11px] tracking-[0.22em] text-[#8CFF1A]">
                  BOOKING LOGGED // REF #{refCode}
                </div>
                <h3 className="font-display text-2xl font-medium text-white">
                  Shoot Reserved for {name}
                </h3>
                <p className="text-sm text-[#8B909A] max-w-sm mx-auto leading-relaxed">
                  Your <strong className="text-white">{selectedPkg}</strong> ({collectionFocus}) booking is now live in the {settings.brandName} Admin Inbox. We will follow up at <strong className="text-white">{email}</strong>.
                </p>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="mt-4 laser-pill-btn px-6 py-2.5 rounded-full text-xs font-medium text-white cursor-pointer"
                >
                  Done
                </button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
