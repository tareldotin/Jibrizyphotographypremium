import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarCheck,
  Check,
  Database,
  Download,
  Edit3,
  Flame,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  Lock,
  Mail,
  MessageSquare,
  Plus,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import type {
  BookingItem,
  EnquiryItem,
  PhotoWork,
  StudioCollection,
  StudioPackage,
  StudioSettings,
} from '../data/photos';
import { useStudio } from '../context/useStudio';
import {
  getStorageEstimate,
  processUploadedImageFile,
  type StorageEstimateInfo,
  type StudioBackupPayload,
} from '../utils/studioDb';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type AdminTab =
  | 'overview'
  | 'photos'
  | 'collections'
  | 'bookings'
  | 'enquiries'
  | 'settings';

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose }) => {
  const {
    photos,
    collections,
    packages,
    enquiries,
    bookings,
    settings,
    addPhoto,
    addPhotos,
    updatePhoto,
    deletePhoto,
    togglePhotoFlag,
    clearAllPhotos,
    addCollection,
    updateCollection,
    deleteCollection,
    updateEnquiry,
    deleteEnquiry,
    updateBooking,
    deleteBooking,
    savePackages,
    updateSettings,
    exportBackupJson,
    importBackupJson,
  } = useStudio();

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [storageInfo, setStorageInfo] = useState<StorageEstimateInfo>({
    usedMB: 0,
    quotaMB: 0,
  });

  // Uploader state
  const [uploadCollectionId, setUploadCollectionId] = useState(
    collections[0]?.id || 'col-editorial'
  );
  const [uploadHero, setUploadHero] = useState(true);
  const [uploadTrending, setUploadTrending] = useState(false);
  const [uploadNew, setUploadNew] = useState(true);
  const [uploadDarkroom, setUploadDarkroom] = useState(false);
  const [optimizeImages, setOptimizeImages] = useState(true);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [isProcessingUpload, setIsProcessingUpload] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [urlTitle, setUrlTitle] = useState('');

  // Photo Edit Modal State
  const [editingPhoto, setEditingPhoto] = useState<PhotoWork | null>(null);

  // Collection Create State
  const [newColName, setNewColName] = useState('');
  const [newColTagline, setNewColTagline] = useState('');

  // Settings Draft State
  const [draftSettings, setDraftSettings] = useState<StudioSettings>(settings);
  const [prevSettingsRef, setPrevSettingsRef] = useState<StudioSettings>(settings);
  if (settings !== prevSettingsRef) {
    setPrevSettingsRef(settings);
    setDraftSettings(settings);
  }

  const [draftPackages, setDraftPackages] = useState<StudioPackage[]>(packages);
  const [prevPackagesRef, setPrevPackagesRef] = useState<StudioPackage[]>(packages);
  if (packages !== prevPackagesRef) {
    setPrevPackagesRef(packages);
    setDraftPackages(packages);
  }

  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    void getStorageEstimate().then(setStorageInfo);
  }, [isOpen, photos.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !editingPhoto) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, editingPhoto, onClose]);

  const showToast = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2600);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === settings.adminPin) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect PIN. Default is 2026 unless updated.');
    }
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsProcessingUpload(true);
    try {
      const targetCol =
        collections.find((c) => c.id === uploadCollectionId) || collections[0];
      const batch: PhotoWork[] = [];
      const baseIndex = photos.length + 1;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        const dataUrl = await processUploadedImageFile(file, optimizeImages);
        const cleanName = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .trim();

        batch.push({
          id: `jbz-${Date.now()}-${i}-${Math.floor(Math.random() * 999)}`,
          code: `JBZ-${String(baseIndex + i).padStart(3, '0')}`,
          title: cleanName || `Studio Frame ${baseIndex + i}`,
          subtitle: `${targetCol?.name || 'Editorial'} capture by ${settings.brandName}`,
          collectionId: targetCol?.id || 'col-editorial',
          category: targetCol?.name || 'Editorial',
          image: dataUrl,
          client: settings.brandName,
          year: String(new Date().getFullYear()),
          location: 'Studio Stage',
          camera: 'Medium Format Digital',
          lens: '85mm Prime f/1.4',
          aperture: 'f/2.0',
          shutter: '1/250s',
          iso: '100',
          lighting: 'Studio Key + Rim Strobe',
          colorStory: '16-bit Jibrizy Darkroom Profile',
          featuredInHero: uploadHero,
          isTrending: uploadTrending,
          isNewArrival: uploadNew,
          isDarkroomPlate: uploadDarkroom,
          likes: 0,
          createdAt: Date.now() + i,
        });
      }

      if (batch.length > 0) {
        await addPhotos(batch);
        showToast(`Uploaded ${batch.length} frame(s) at $0 cost`);
        const est = await getStorageEstimate();
        setStorageInfo(est);
      }
    } finally {
      setIsProcessingUpload(false);
    }
  };

  const handleAddByUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    const targetCol =
      collections.find((c) => c.id === uploadCollectionId) || collections[0];
    const nextNum = photos.length + 1;

    await addPhoto({
      id: `jbz-url-${Date.now()}`,
      code: `JBZ-${String(nextNum).padStart(3, '0')}`,
      title: urlTitle.trim() || `Frame ${nextNum}`,
      subtitle: `${targetCol?.name || 'Editorial'} master`,
      collectionId: targetCol?.id || 'col-editorial',
      category: targetCol?.name || 'Editorial',
      image: urlInput.trim(),
      client: settings.brandName,
      year: String(new Date().getFullYear()),
      location: 'Studio',
      camera: 'Medium Format',
      lens: '90mm Prime',
      aperture: 'f/2.8',
      shutter: '1/200s',
      iso: '64',
      lighting: 'Studio Strobe',
      colorStory: 'Custom Color Grade',
      featuredInHero: uploadHero,
      isTrending: uploadTrending,
      isNewArrival: uploadNew,
      isDarkroomPlate: uploadDarkroom,
      likes: 0,
      createdAt: Date.now(),
    });
    setUrlInput('');
    setUrlTitle('');
    showToast('Added image URL to portfolio');
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    const nextNum = collections.length + 1;
    const col: StudioCollection = {
      id: `col-${Date.now()}`,
      name: newColName.trim(),
      tagline: newColTagline.trim() || 'Curated photography collection',
      accentCode: `COL-${String(nextNum).padStart(2, '0')}`,
    };
    await addCollection(col);
    setNewColName('');
    setNewColTagline('');
    showToast(`Created collection "${col.name}"`);
  };

  const handleSaveSettingsAndPackages = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings(draftSettings);
    await savePackages(draftPackages);
    showToast('Studio settings & packages saved');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as StudioBackupPayload;
      await importBackupJson(parsed);
      showToast('Restored studio backup successfully');
    } catch {
      showToast('Invalid backup JSON file');
    }
    e.target.value = '';
  };

  const unreadEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] bg-black/92 backdrop-blur-2xl flex items-center justify-center p-2 sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-7xl h-[94vh] rounded-3xl bg-[#07090d] border border-white/14 shadow-[0_32px_120px_rgba(0,0,0,0.98)] overflow-hidden flex flex-col"
          >
            {/* Top Admin Header Bar */}
            <div className="shrink-0 px-5 sm:px-7 py-4 border-b border-white/10 bg-[#0a0d12] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#8CFF1A]/12 border border-[#8CFF1A]/45 flex items-center justify-center text-[#8CFF1A]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-base sm:text-lg font-semibold text-white">
                      {settings.brandName} // Pro Admin Studio
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-[#8CFF1A]/15 border border-[#8CFF1A]/40 font-mono-tech text-[9px] text-[#D8FF9C] tracking-wider">
                      $0.00 / MO SERVERLESS
                    </span>
                  </div>
                  <p className="font-mono-tech text-[10px] text-white/45">
                    LOCAL INDEXEDDB ENGINE · {storageInfo.usedMB} MB USED · ZERO CLOUD FEES
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {savedNotice && (
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#8CFF1A]/15 border border-[#8CFF1A]/45 text-xs text-[#D8FF9C]">
                    <Check className="w-3.5 h-3.5" />
                    {savedNotice}
                  </span>
                )}
                {unlocked && (
                  <button
                    type="button"
                    onClick={() => setUnlocked(false)}
                    className="px-3 py-1.5 rounded-full border border-white/12 bg-white/[0.03] hover:border-white/30 font-mono-tech text-[10px] text-white/70 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3 h-3" />
                    <span className="hidden sm:inline">LOCK</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Admin Panel"
                  className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/12 text-white/75 hover:text-white hover:border-[#8CFF1A]/60 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!unlocked ? (
              /* PIN Gate */
              <div className="flex-1 flex items-center justify-center p-6">
                <form
                  onSubmit={handlePinSubmit}
                  className="w-full max-w-md p-8 rounded-3xl bg-[#0c0f15] border border-white/12 text-center space-y-5 shadow-2xl"
                >
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#8CFF1A]/12 border border-[#8CFF1A]/45 flex items-center justify-center text-[#8CFF1A]">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] tracking-[0.22em] text-[#8CFF1A] uppercase">
                      Studio Access Control
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl font-medium text-white">
                      Unlock Jibrizy Admin
                    </h3>
                    <p className="mt-1.5 text-xs text-[#8B909A]">
                      100% private local studio manager ($0 hosting/database cost). Default studio PIN:{' '}
                      <code className="px-1.5 py-0.5 rounded bg-white/10 text-[#D8FF9C] font-mono-tech">
                        2026
                      </code>
                    </p>
                  </div>

                  <div>
                    <input
                      type="password"
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="Enter Studio PIN (2026)"
                      autoFocus
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/15 text-center font-mono-tech tracking-[0.3em] text-white placeholder:tracking-normal placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]"
                    />
                    {pinError && (
                      <p className="mt-2 text-xs text-red-400">{pinError}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#8CFF1A] hover:bg-[#a6ff4d] text-black text-sm font-medium flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(140,255,26,0.3)] cursor-pointer"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>Enter Pro Admin Studio</span>
                  </button>
                </form>
              </div>
            ) : (
              /* Main Admin Workspace */
              <div className="flex-1 flex flex-col md:flex-row min-h-0">
                {/* Sidebar */}
                <aside className="shrink-0 md:w-60 border-b md:border-b-0 md:border-r border-white/10 bg-[#090b10] p-3 flex md:flex-col gap-1.5 overflow-x-auto">
                  {[
                    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                    {
                      id: 'photos',
                      label: `Photos (${photos.length})`,
                      icon: ImageIcon,
                    },
                    {
                      id: 'collections',
                      label: `Collections (${collections.length})`,
                      icon: FolderOpen,
                    },
                    {
                      id: 'bookings',
                      label: 'Book Shoot',
                      badge: pendingBookings,
                      icon: CalendarCheck,
                    },
                    {
                      id: 'enquiries',
                      label: 'Enquiries',
                      badge: unreadEnquiries,
                      icon: MessageSquare,
                    },
                    { id: 'settings', label: 'Settings & $0 Backup', icon: Settings },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id as AdminTab)}
                        className={`shrink-0 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[#8CFF1A] text-black shadow-[0_0_20px_rgba(140,255,26,0.28)]'
                            : 'text-white/65 hover:text-white hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          <span>{tab.label}</span>
                        </span>
                        {tab.badge && tab.badge > 0 ? (
                          <span
                            className={`px-1.5 py-0.5 rounded-full font-mono-tech text-[9px] font-bold ${
                              active ? 'bg-black text-[#8CFF1A]' : 'bg-[#8CFF1A] text-black'
                            }`}
                          >
                            {tab.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </aside>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-8">
                  {activeTab === 'overview' && (
                    <div className="space-y-8">
                      <div>
                        <h3 className="font-display text-2xl font-medium text-white">
                          Studio Command Center
                        </h3>
                        <p className="text-xs text-[#8B909A] mt-1">
                          Everything runs locally in IndexedDB with zero database or hosting costs. Export JSON backups anytime.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          {
                            label: 'UPLOADED FRAMES',
                            value: photos.length,
                            sub: `${photos.filter((p) => p.featuredInHero).length} in Hero Scanner`,
                            icon: ImageIcon,
                          },
                          {
                            label: 'TRENDING / NEW',
                            value: `${photos.filter((p) => p.isTrending).length} / ${
                              photos.filter((p) => p.isNewArrival).length
                            }`,
                            sub: 'Featured in sections',
                            icon: Flame,
                          },
                          {
                            label: 'SHOOT BOOKINGS',
                            value: bookings.length,
                            sub: `${pendingBookings} pending review`,
                            icon: CalendarCheck,
                          },
                          {
                            label: 'ENQUIRIES INBOX',
                            value: enquiries.length,
                            sub: `${unreadEnquiries} unread`,
                            icon: MessageSquare,
                          },
                        ].map((card) => {
                          const Icon = card.icon;
                          return (
                            <div
                              key={card.label}
                              className="p-5 rounded-2xl bg-[#0c0f15] border border-white/10"
                            >
                              <div className="flex items-center justify-between text-white/45">
                                <span className="font-mono-tech text-[10px] tracking-widest">
                                  {card.label}
                                </span>
                                <Icon className="w-4 h-4 text-[#8CFF1A]" />
                              </div>
                              <div className="mt-3 font-display text-3xl font-semibold text-white">
                                {card.value}
                              </div>
                              <div className="mt-1 text-xs text-white/50">{card.sub}</div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-6 rounded-2xl bg-[#0c0f15] border border-[#8CFF1A]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#8CFF1A]">
                            ZERO-COST INFRASTRUCTURE
                          </div>
                          <h4 className="mt-1 font-display text-lg font-medium text-white">
                            Ready to Upload Your Real Photography?
                          </h4>
                          <p className="text-xs text-[#8B909A] mt-1">
                            Drop images directly into the Photos tab to populate Hero 3D Scanner, Trending, Collections, New Arrivals, and Darkroom Lab instantly.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('photos')}
                          className="shrink-0 px-5 py-2.5 rounded-full bg-[#8CFF1A] text-black text-xs font-medium flex items-center gap-2 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Go to Uploader</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === 'photos' && (
                    <div className="space-y-6">
                      {/* Upload Settings + Dropzone */}
                      <div className="p-6 rounded-3xl bg-[#0c0f15] border border-white/12 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <h3 className="font-display text-xl font-medium text-white">
                              Upload Photography ($0 Local Storage)
                            </h3>
                            <p className="text-xs text-[#8B909A] mt-0.5">
                              Drag &amp; drop multiple JPG/PNG/WebP photos or add by URL. Stored directly in IndexedDB.
                            </p>
                          </div>
                          {photos.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                void clearAllPhotos();
                                showToast('Cleared all photos');
                              }}
                              className="px-3 py-1.5 rounded-full border border-red-500/35 text-red-400 hover:bg-red-500/10 text-xs flex items-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Clear All
                            </button>
                          )}
                        </div>

                        {/* Default Target Collection & Flags */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center p-4 rounded-2xl bg-black/40 border border-white/8">
                          <div>
                            <label className="block font-mono-tech text-[10px] text-white/50 mb-1.5">
                              ASSIGN COLLECTION
                            </label>
                            <select
                              value={uploadCollectionId}
                              onChange={(e) => setUploadCollectionId(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-[#12161e] border border-white/12 text-xs text-white"
                            >
                              {collections.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {[
                              {
                                label: 'Hero 3D Scanner',
                                state: uploadHero,
                                set: setUploadHero,
                              },
                              {
                                label: 'Trending',
                                state: uploadTrending,
                                set: setUploadTrending,
                              },
                              {
                                label: 'New Arrival',
                                state: uploadNew,
                                set: setUploadNew,
                              },
                              {
                                label: 'Darkroom Lab',
                                state: uploadDarkroom,
                                set: setUploadDarkroom,
                              },
                              {
                                label: 'Web Optimize (1800px)',
                                state: optimizeImages,
                                set: setOptimizeImages,
                              },
                            ].map((opt) => (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => opt.set(!opt.state)}
                                className={`px-3 py-1.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                                  opt.state
                                    ? 'border-[#8CFF1A]/60 bg-[#8CFF1A]/15 text-[#D8FF9C]'
                                    : 'border-white/12 bg-white/[0.03] text-white/55'
                                }`}
                              >
                                {opt.state ? '✓ ' : '+ '}
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Drag & Drop Zone */}
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingFiles(true);
                          }}
                          onDragLeave={() => setIsDraggingFiles(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingFiles(false);
                            void handleFilesSelected(e.dataTransfer.files);
                          }}
                          onClick={() => fileInputRef.current?.click()}
                          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                            isDraggingFiles
                              ? 'border-[#8CFF1A] bg-[#8CFF1A]/10'
                              : 'border-white/15 hover:border-[#8CFF1A]/55 bg-white/[0.02]'
                          }`}
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              void handleFilesSelected(e.target.files);
                              e.target.value = '';
                            }}
                          />
                          <Upload className="w-8 h-8 mx-auto text-[#8CFF1A] mb-3" />
                          <p className="text-sm font-medium text-white">
                            {isProcessingUpload
                              ? 'Optimizing & saving to local studio vault...'
                              : 'Click or Drag & Drop your photos here'}
                          </p>
                          <p className="text-xs text-white/45 mt-1">
                            Supports multi-file upload · Instantly updates Hero Scanner, Trending, Collections &amp; New Arrivals
                          </p>
                        </div>

                        {/* Optional Image URL Adder */}
                        <form
                          onSubmit={handleAddByUrl}
                          className="flex flex-col sm:flex-row gap-2.5"
                        >
                          <input
                            type="text"
                            value={urlTitle}
                            onChange={(e) => setUrlTitle(e.target.value)}
                            placeholder="Photo title (optional)"
                            className="sm:w-48 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white placeholder:text-white/30"
                          />
                          <div className="relative flex-1">
                            <Link2 className="w-3.5 h-3.5 text-white/35 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="url"
                              value={urlInput}
                              onChange={(e) => setUrlInput(e.target.value)}
                              placeholder="Or paste external image URL (https://...)"
                              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white placeholder:text-white/30"
                            />
                          </div>
                          <button
                            type="submit"
                            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#8CFF1A] hover:text-black text-xs font-medium text-white transition-colors cursor-pointer"
                          >
                            Add URL
                          </button>
                        </form>
                      </div>

                      {/* Photo Library Cards */}
                      {photos.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {photos.map((photo) => (
                            <div
                              key={photo.id}
                              className="rounded-2xl bg-[#0c0f15] border border-white/10 overflow-hidden flex flex-col"
                            >
                              <div className="relative h-48 bg-black">
                                <img
                                  src={photo.image}
                                  alt={photo.title}
                                  className="w-full h-full object-cover"
                                />
                                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/75 border border-white/15 font-mono-tech text-[9px] text-white/85">
                                  {photo.category}
                                </span>
                                <div className="absolute top-2.5 right-2.5 flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingPhoto(photo)}
                                    title="Edit metadata"
                                    className="w-7 h-7 rounded-full bg-black/75 border border-white/15 text-white hover:border-[#8CFF1A] hover:text-[#8CFF1A] flex items-center justify-center cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void deletePhoto(photo.id);
                                      showToast('Photo removed');
                                    }}
                                    title="Delete photo"
                                    className="w-7 h-7 rounded-full bg-black/75 border border-white/15 text-red-400 hover:bg-red-500/20 flex items-center justify-center cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                <div>
                                  <div className="font-mono-tech text-[9px] text-[#8CFF1A]">
                                    {photo.code}
                                  </div>
                                  <div className="font-display text-sm font-medium text-white truncate">
                                    {photo.title}
                                  </div>
                                  <div className="text-[11px] text-white/45 truncate">
                                    {photo.camera} · {photo.aperture}
                                  </div>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                  {(
                                    [
                                      ['featuredInHero', 'HERO'],
                                      ['isTrending', 'TRENDING'],
                                      ['isNewArrival', 'NEW'],
                                      ['isDarkroomPlate', 'DARKROOM'],
                                    ] as const
                                  ).map(([flagKey, label]) => {
                                    const active = photo[flagKey];
                                    return (
                                      <button
                                        key={flagKey}
                                        type="button"
                                        onClick={() =>
                                          void togglePhotoFlag(photo.id, flagKey)
                                        }
                                        className={`px-2 py-1 rounded-md font-mono-tech text-[9px] border transition-colors cursor-pointer ${
                                          active
                                            ? 'border-[#8CFF1A]/60 bg-[#8CFF1A]/15 text-[#D8FF9C]'
                                            : 'border-white/10 bg-white/[0.02] text-white/45 hover:text-white'
                                        }`}
                                      >
                                        {label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'collections' && (
                    <div className="space-y-6">
                      <form
                        onSubmit={handleCreateCollection}
                        className="p-5 rounded-2xl bg-[#0c0f15] border border-white/12 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                      >
                        <div className="sm:col-span-4">
                          <label className="block font-mono-tech text-[10px] text-white/50 mb-1">
                            COLLECTION NAME *
                          </label>
                          <input
                            type="text"
                            required
                            value={newColName}
                            onChange={(e) => setNewColName(e.target.value)}
                            placeholder="e.g. Bridal Couture"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                          />
                        </div>
                        <div className="sm:col-span-6">
                          <label className="block font-mono-tech text-[10px] text-white/50 mb-1">
                            DESCRIPTION / TAGLINE
                          </label>
                          <input
                            type="text"
                            value={newColTagline}
                            onChange={(e) => setNewColTagline(e.target.value)}
                            placeholder="Mood & creative notes..."
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                          />
                        </div>
                        <button
                          type="submit"
                          className="sm:col-span-2 py-2.5 px-4 rounded-xl bg-[#8CFF1A] text-black text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          Add
                        </button>
                      </form>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {collections.map((col) => {
                          const count = photos.filter(
                            (p) => p.collectionId === col.id || p.category === col.name
                          ).length;
                          return (
                            <div
                              key={col.id}
                              className="p-5 rounded-2xl bg-[#0c0f15] border border-white/10 space-y-3"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-mono-tech text-[10px] text-[#8CFF1A]">
                                  {col.accentCode} · {count} FRAMES
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void deleteCollection(col.id)}
                                  className="text-red-400 hover:text-red-300 cursor-pointer"
                                  title="Delete collection"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={col.name}
                                onChange={(e) =>
                                  void updateCollection({ ...col, name: e.target.value })
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 font-display text-base text-white"
                              />
                              <input
                                type="text"
                                value={col.tagline}
                                onChange={(e) =>
                                  void updateCollection({
                                    ...col,
                                    tagline: e.target.value,
                                  })
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/8 text-xs text-white/65"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {activeTab === 'bookings' && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-display text-2xl font-medium text-white">
                          Shoot Bookings ({bookings.length})
                        </h3>
                        <p className="text-xs text-[#8B909A]">
                          Reservations submitted from the Book Shoot modal.
                        </p>
                      </div>

                      {bookings.length === 0 ? (
                        <div className="p-10 rounded-2xl border border-dashed border-white/12 text-center text-sm text-white/50">
                          No shoot bookings submitted yet.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {bookings.map((bk) => (
                            <div
                              key={bk.id}
                              className="p-5 rounded-2xl bg-[#0c0f15] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[#8CFF1A]/15 text-[#D8FF9C]">
                                    #{bk.refCode}
                                  </span>
                                  <span className="font-display text-base font-medium text-white">
                                    {bk.name}
                                  </span>
                                  <span className="text-xs text-white/50">
                                    {bk.email} {bk.phone ? `· ${bk.phone}` : ''}
                                  </span>
                                </div>
                                <div className="text-xs text-[#8CFF1A]">
                                  {bk.packageName} · {bk.collectionFocus} · Date:{' '}
                                  {bk.shootDate || 'Flexible'} · {bk.location}
                                </div>
                                {bk.brief && (
                                  <p className="text-xs text-white/65 pt-1">
                                    “{bk.brief}”
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <select
                                  value={bk.status}
                                  onChange={(e) =>
                                    void updateBooking(bk.id, {
                                      status: e.target.value as BookingItem['status'],
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-xl bg-[#131720] border border-white/12 text-xs text-white"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="confirmed">Confirmed</option>
                                  <option value="completed">Completed</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => void deleteBooking(bk.id)}
                                  className="p-2 rounded-xl border border-white/10 text-red-400 hover:bg-red-500/15 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'enquiries' && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-display text-2xl font-medium text-white">
                          Client Enquiries ({enquiries.length})
                        </h3>
                        <p className="text-xs text-[#8B909A]">
                          Direct messages received from the Enquire section.
                        </p>
                      </div>

                      {enquiries.length === 0 ? (
                        <div className="p-10 rounded-2xl border border-dashed border-white/12 text-center text-sm text-white/50">
                          No enquiries yet.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {enquiries.map((enq) => (
                            <div
                              key={enq.id}
                              className="p-5 rounded-2xl bg-[#0c0f15] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-white/10 text-[#8CFF1A]">
                                    {enq.inquiryType}
                                  </span>
                                  <span className="font-display text-base font-medium text-white">
                                    {enq.name}
                                  </span>
                                  <span className="text-xs text-white/50">
                                    {enq.email} {enq.phone ? `· ${enq.phone}` : ''}
                                  </span>
                                </div>
                                <p className="text-xs text-white/75 pt-1">
                                  {enq.message}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <a
                                  href={`mailto:${enq.email}?subject=Re: ${settings.brandName} Enquiry`}
                                  className="px-3 py-1.5 rounded-xl border border-white/12 bg-white/[0.04] text-xs text-white flex items-center gap-1.5 hover:border-[#8CFF1A]"
                                >
                                  <Mail className="w-3.5 h-3.5 text-[#8CFF1A]" />
                                  Reply
                                </a>
                                <select
                                  value={enq.status}
                                  onChange={(e) =>
                                    void updateEnquiry(enq.id, {
                                      status: e.target.value as EnquiryItem['status'],
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-xl bg-[#131720] border border-white/12 text-xs text-white"
                                >
                                  <option value="new">New</option>
                                  <option value="replied">Replied</option>
                                  <option value="archived">Archived</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => void deleteEnquiry(enq.id)}
                                  className="p-2 rounded-xl border border-white/10 text-red-400 hover:bg-red-500/15 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'settings' && (
                    <form onSubmit={handleSaveSettingsAndPackages} className="space-y-8">
                      {/* Studio Identity */}
                      <div className="p-6 rounded-2xl bg-[#0c0f15] border border-white/10 space-y-4">
                        <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#8CFF1A]">
                          <Sliders className="w-3.5 h-3.5" />
                          <span>BRAND &amp; STUDIO SETTINGS</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block font-mono-tech text-[10px] text-white/50 mb-1">
                              PAGE / BRAND NAME
                            </label>
                            <input
                              type="text"
                              value={draftSettings.brandName}
                              onChange={(e) =>
                                setDraftSettings({
                                  ...draftSettings,
                                  brandName: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block font-mono-tech text-[10px] text-white/50 mb-1">
                              ADMIN PIN CODE
                            </label>
                            <input
                              type="text"
                              value={draftSettings.adminPin}
                              onChange={(e) =>
                                setDraftSettings({
                                  ...draftSettings,
                                  adminPin: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white font-mono-tech"
                            />
                          </div>
                          <div>
                            <label className="block font-mono-tech text-[10px] text-white/50 mb-1">
                              CONTACT EMAIL
                            </label>
                            <input
                              type="email"
                              value={draftSettings.email}
                              onChange={(e) =>
                                setDraftSettings({
                                  ...draftSettings,
                                  email: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block font-mono-tech text-[10px] text-white/50 mb-1">
                              PHONE / WHATSAPP
                            </label>
                            <input
                              type="text"
                              value={draftSettings.phone}
                              onChange={(e) =>
                                setDraftSettings({
                                  ...draftSettings,
                                  phone: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block font-mono-tech text-[10px] text-white/50 mb-1">
                              INSTAGRAM HANDLE
                            </label>
                            <input
                              type="text"
                              value={draftSettings.instagram}
                              onChange={(e) =>
                                setDraftSettings({
                                  ...draftSettings,
                                  instagram: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block font-mono-tech text-[10px] text-white/50 mb-1">
                              LOCATIONS TAG
                            </label>
                            <input
                              type="text"
                              value={draftSettings.locations}
                              onChange={(e) =>
                                setDraftSettings({
                                  ...draftSettings,
                                  locations: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Packages Editor */}
                      <div className="p-6 rounded-2xl bg-[#0c0f15] border border-white/10 space-y-4">
                        <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#8CFF1A]">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>SESSION PACKAGES</span>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                          {draftPackages.map((pkg, idx) => (
                            <div
                              key={pkg.id}
                              className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2.5"
                            >
                              <input
                                type="text"
                                value={pkg.name}
                                onChange={(e) => {
                                  const copy = [...draftPackages];
                                  copy[idx] = { ...pkg, name: e.target.value };
                                  setDraftPackages(copy);
                                }}
                                className="w-full px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-medium text-white"
                              />
                              <input
                                type="text"
                                value={pkg.price}
                                onChange={(e) => {
                                  const copy = [...draftPackages];
                                  copy[idx] = { ...pkg, price: e.target.value };
                                  setDraftPackages(copy);
                                }}
                                className="w-full px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-mono-tech text-[#8CFF1A]"
                              />
                              <textarea
                                rows={2}
                                value={pkg.description}
                                onChange={(e) => {
                                  const copy = [...draftPackages];
                                  copy[idx] = { ...pkg, description: e.target.value };
                                  setDraftPackages(copy);
                                }}
                                className="w-full px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] text-white/70 resize-none"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={exportBackupJson}
                            className="px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#8CFF1A] text-xs text-white flex items-center gap-2 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-[#8CFF1A]" />
                            Export Studio Backup (.json)
                          </button>
                          <button
                            type="button"
                            onClick={() => restoreInputRef.current?.click()}
                            className="px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#8CFF1A] text-xs text-white flex items-center gap-2 cursor-pointer"
                          >
                            <Database className="w-3.5 h-3.5 text-[#8CFF1A]" />
                            Restore Backup
                          </button>
                          <input
                            ref={restoreInputRef}
                            type="file"
                            accept="application/json"
                            className="hidden"
                            onChange={(e) => void handleRestoreFile(e)}
                          />
                        </div>

                        <button
                          type="submit"
                          className="px-6 py-2.5 rounded-full bg-[#8CFF1A] text-black text-xs font-semibold shadow-[0_0_24px_rgba(140,255,26,0.3)] cursor-pointer"
                        >
                          Save All Changes
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* Inline Photo Metadata Editor Overlay */}
            {editingPhoto && (
              <div
                onClick={() => setEditingPhoto(null)}
                className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg rounded-3xl bg-[#0e1219] border border-white/15 p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-lg font-medium text-white">
                      Edit Frame Details
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditingPhoto(null)}
                      className="text-white/60 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono-tech text-[9px] text-white/50 mb-1">
                        TITLE
                      </label>
                      <input
                        type="text"
                        value={editingPhoto.title}
                        onChange={(e) =>
                          setEditingPhoto({ ...editingPhoto, title: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-[9px] text-white/50 mb-1">
                        COLLECTION
                      </label>
                      <select
                        value={editingPhoto.collectionId}
                        onChange={(e) => {
                          const col = collections.find(
                            (c) => c.id === e.target.value
                          );
                          setEditingPhoto({
                            ...editingPhoto,
                            collectionId: e.target.value,
                            category: col?.name || editingPhoto.category,
                          });
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#131720] border border-white/12 text-xs text-white"
                      >
                        {collections.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono-tech text-[9px] text-white/50 mb-1">
                        CAMERA
                      </label>
                      <input
                        type="text"
                        value={editingPhoto.camera}
                        onChange={(e) =>
                          setEditingPhoto({ ...editingPhoto, camera: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-[9px] text-white/50 mb-1">
                        LENS
                      </label>
                      <input
                        type="text"
                        value={editingPhoto.lens}
                        onChange={(e) =>
                          setEditingPhoto({ ...editingPhoto, lens: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono-tech text-[9px] text-white/50 mb-1">
                      SUBTITLE / STORY
                    </label>
                    <input
                      type="text"
                      value={editingPhoto.subtitle}
                      onChange={(e) =>
                        setEditingPhoto({ ...editingPhoto, subtitle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-white"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingPhoto(null)}
                      className="px-4 py-2 rounded-full border border-white/12 text-xs text-white/75 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await updatePhoto(editingPhoto);
                        setEditingPhoto(null);
                        showToast('Updated frame metadata');
                      }}
                      className="px-5 py-2 rounded-full bg-[#8CFF1A] text-black text-xs font-medium cursor-pointer"
                    >
                      Save Frame
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
