import React, { useCallback, useEffect, useState } from 'react';
import { StudioContext } from './useStudio';
import {
  type BookingItem,
  DEFAULT_COLLECTIONS,
  DEFAULT_PACKAGES,
  DEFAULT_SETTINGS,
  type EnquiryItem,
  INITIAL_PHOTOS,
  type PhotoWork,
  type StudioCollection,
  type StudioPackage,
  type StudioSettings,
} from '../data/photos';
import {
  dbClearPhotos,
  dbDeletePhoto,
  dbGetAllPhotos,
  dbGetKv,
  dbPutManyPhotos,
  dbPutPhoto,
  dbSetKv,
  type StudioBackupPayload,
} from '../utils/studioDb';

// Exported via ./useStudio.ts for clean Fast Refresh support

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loaded, setLoaded] = useState(false);
  const [photos, setPhotos] = useState<PhotoWork[]>(INITIAL_PHOTOS);
  const [collections, setCollections] = useState<StudioCollection[]>(DEFAULT_COLLECTIONS);
  const [packages, setPackages] = useState<StudioPackage[]>(DEFAULT_PACKAGES);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    Promise.all([
      dbGetAllPhotos(),
      dbGetKv<StudioCollection[]>('collections', DEFAULT_COLLECTIONS),
      dbGetKv<StudioPackage[]>('packages', DEFAULT_PACKAGES),
      dbGetKv<EnquiryItem[]>('enquiries', []),
      dbGetKv<BookingItem[]>('bookings', []),
      dbGetKv<StudioSettings>('settings', DEFAULT_SETTINGS),
    ]).then(([ph, cols, pkgs, enqs, bks, cfg]) => {
      if (!active) return;
      setPhotos(ph);
      setCollections(cols);
      setPackages(pkgs);
      setEnquiries(enqs);
      setBookings(bks);
      setSettings(cfg);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const addPhoto = useCallback(async (photo: PhotoWork) => {
    setPhotos((prev) => [photo, ...prev]);
    await dbPutPhoto(photo);
  }, []);

  const addPhotos = useCallback(async (newPhotos: PhotoWork[]) => {
    setPhotos((prev) => [...newPhotos, ...prev]);
    await dbPutManyPhotos(newPhotos);
  }, []);

  const updatePhoto = useCallback(async (photo: PhotoWork) => {
    setPhotos((prev) => prev.map((p) => (p.id === photo.id ? photo : p)));
    await dbPutPhoto(photo);
  }, []);

  const deletePhoto = useCallback(async (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    await dbDeletePhoto(id);
  }, []);

  const togglePhotoFlag = useCallback(
    async (
      id: string,
      flag: 'featuredInHero' | 'isTrending' | 'isNewArrival' | 'isDarkroomPlate'
    ) => {
      let updated: PhotoWork | null = null;
      setPhotos((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          updated = { ...p, [flag]: !p[flag] };
          return updated;
        })
      );
      if (updated) await dbPutPhoto(updated);
    },
    []
  );

  const likePhoto = useCallback(async (id: string) => {
    let updated: PhotoWork | null = null;
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        updated = { ...p, likes: p.likes + 1 };
        return updated;
      })
    );
    if (updated) await dbPutPhoto(updated);
  }, []);

  const clearAllPhotos = useCallback(async () => {
    setPhotos([]);
    await dbClearPhotos();
  }, []);

  const addCollection = useCallback(async (col: StudioCollection) => {
    setCollections((prev) => {
      const next = [...prev, col];
      void dbSetKv('collections', next);
      return next;
    });
  }, []);

  const updateCollection = useCallback(async (col: StudioCollection) => {
    setCollections((prev) => {
      const next = prev.map((c) => (c.id === col.id ? col : c));
      void dbSetKv('collections', next);
      return next;
    });
    // Also sync category name on photos matching this collectionId
    setPhotos((prev) => {
      const changed: PhotoWork[] = [];
      const next = prev.map((p) => {
        if (p.collectionId === col.id && p.category !== col.name) {
          const u = { ...p, category: col.name };
          changed.push(u);
          return u;
        }
        return p;
      });
      if (changed.length > 0) void dbPutManyPhotos(changed);
      return next;
    });
  }, []);

  const deleteCollection = useCallback(async (id: string) => {
    setCollections((prev) => {
      const next = prev.filter((c) => c.id !== id);
      void dbSetKv('collections', next);
      return next;
    });
  }, []);

  const submitEnquiry = useCallback(
    async (input: Omit<EnquiryItem, 'id' | 'status' | 'adminNote' | 'createdAt'>) => {
      const item: EnquiryItem = {
        ...input,
        id: `enq-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        status: 'new',
        adminNote: '',
        createdAt: Date.now(),
      };
      setEnquiries((prev) => {
        const next = [item, ...prev];
        void dbSetKv('enquiries', next);
        return next;
      });
      return item;
    },
    []
  );

  const updateEnquiry = useCallback(async (id: string, patch: Partial<EnquiryItem>) => {
    setEnquiries((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...patch } : e));
      void dbSetKv('enquiries', next);
      return next;
    });
  }, []);

  const deleteEnquiry = useCallback(async (id: string) => {
    setEnquiries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      void dbSetKv('enquiries', next);
      return next;
    });
  }, []);

  const submitBooking = useCallback(
    async (
      input: Omit<BookingItem, 'id' | 'refCode' | 'status' | 'adminNote' | 'createdAt'>
    ) => {
      const item: BookingItem = {
        ...input,
        id: `bk-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        refCode: `JBZ-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'pending',
        adminNote: '',
        createdAt: Date.now(),
      };
      setBookings((prev) => {
        const next = [item, ...prev];
        void dbSetKv('bookings', next);
        return next;
      });
      return item;
    },
    []
  );

  const updateBooking = useCallback(async (id: string, patch: Partial<BookingItem>) => {
    setBookings((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, ...patch } : b));
      void dbSetKv('bookings', next);
      return next;
    });
  }, []);

  const deleteBooking = useCallback(async (id: string) => {
    setBookings((prev) => {
      const next = prev.filter((b) => b.id !== id);
      void dbSetKv('bookings', next);
      return next;
    });
  }, []);

  const savePackages = useCallback(async (pkgs: StudioPackage[]) => {
    setPackages(pkgs);
    await dbSetKv('packages', pkgs);
  }, []);

  const updateSettings = useCallback(async (next: StudioSettings) => {
    setSettings(next);
    await dbSetKv('settings', next);
  }, []);

  const exportBackupJson = useCallback(() => {
    const payload: StudioBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      photos,
      collections,
      packages,
      enquiries,
      bookings,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jibrizy-photography-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [photos, collections, packages, enquiries, bookings, settings]);

  const importBackupJson = useCallback(async (payload: StudioBackupPayload) => {
    if (Array.isArray(payload.photos)) {
      await dbClearPhotos();
      await dbPutManyPhotos(payload.photos);
      setPhotos(payload.photos);
    }
    if (Array.isArray(payload.collections)) {
      await dbSetKv('collections', payload.collections);
      setCollections(payload.collections);
    }
    if (Array.isArray(payload.packages)) {
      await dbSetKv('packages', payload.packages);
      setPackages(payload.packages);
    }
    if (Array.isArray(payload.enquiries)) {
      await dbSetKv('enquiries', payload.enquiries);
      setEnquiries(payload.enquiries);
    }
    if (Array.isArray(payload.bookings)) {
      await dbSetKv('bookings', payload.bookings);
      setBookings(payload.bookings);
    }
    if (payload.settings) {
      await dbSetKv('settings', payload.settings);
      setSettings(payload.settings);
    }
  }, []);

  return (
    <StudioContext.Provider
      value={{
        loaded,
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
        likePhoto,
        clearAllPhotos,
        addCollection,
        updateCollection,
        deleteCollection,
        submitEnquiry,
        updateEnquiry,
        deleteEnquiry,
        submitBooking,
        updateBooking,
        deleteBooking,
        savePackages,
        updateSettings,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export { StudioContext };
