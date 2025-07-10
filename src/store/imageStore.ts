
import { create } from 'zustand';

interface ImageStoreState {
  imageUrl: string | null;
  imageFile: File | null;
  setImage: (url: string, file: File) => void;
  clearImage: () => void;
}

export const useImageStore = create<ImageStoreState>((set) => ({
  imageUrl: null,
  imageFile: null,
  setImage: (url, file) => set({ imageUrl: url, imageFile: file }),
  clearImage: () => set({ imageUrl: null, imageFile: null }),
}));
