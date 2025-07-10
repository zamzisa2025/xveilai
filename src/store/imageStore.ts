
import { create } from 'zustand';

interface ImageStoreState {
  imageUrl: string | null;
  setImageUrl: (url: string) => void;
  clearImageUrl: () => void;
}

export const useImageStore = create<ImageStoreState>((set) => ({
  imageUrl: null,
  setImageUrl: (url) => set({ imageUrl: url }),
  clearImageUrl: () => set({ imageUrl: null }),
}));
