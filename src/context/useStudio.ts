import { createContext, useContext } from 'react';
import type {
  BookingItem,
  EnquiryItem,
  PhotoWork,
  StudioCollection,
  StudioPackage,
  StudioSettings,
} from '../data/photos';
import type { StudioBackupPayload } from '../utils/studioDb';

export interface StudioContextValue {
  loaded: boolean;
  photos: PhotoWork[];
  collections: StudioCollection[];
  packages: StudioPackage[];
  enquiries: EnquiryItem[];
  bookings: BookingItem[];
  settings: StudioSettings;

  addPhoto: (photo: PhotoWork) => Promise<void>;
  addPhotos: (newPhotos: PhotoWork[]) => Promise<void>;
  updatePhoto: (photo: PhotoWork) => Promise<void>;
  deletePhoto: (id: string) => Promise<void>;
  togglePhotoFlag: (
    id: string,
    flag: 'featuredInHero' | 'isTrending' | 'isNewArrival' | 'isDarkroomPlate'
  ) => Promise<void>;
  likePhoto: (id: string) => Promise<void>;
  clearAllPhotos: () => Promise<void>;

  addCollection: (col: StudioCollection) => Promise<void>;
  updateCollection: (col: StudioCollection) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;

  submitEnquiry: (
    input: Omit<EnquiryItem, 'id' | 'status' | 'adminNote' | 'createdAt'>
  ) => Promise<EnquiryItem>;
  updateEnquiry: (id: string, patch: Partial<EnquiryItem>) => Promise<void>;
  deleteEnquiry: (id: string) => Promise<void>;

  submitBooking: (
    input: Omit<BookingItem, 'id' | 'refCode' | 'status' | 'adminNote' | 'createdAt'>
  ) => Promise<BookingItem>;
  updateBooking: (id: string, patch: Partial<BookingItem>) => Promise<void>;
  deleteBooking: (id: string) => Promise<void>;

  savePackages: (pkgs: StudioPackage[]) => Promise<void>;
  updateSettings: (next: StudioSettings) => Promise<void>;

  exportBackupJson: () => void;
  importBackupJson: (payload: StudioBackupPayload) => Promise<void>;
}

export const StudioContext = createContext<StudioContextValue | null>(null);

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
