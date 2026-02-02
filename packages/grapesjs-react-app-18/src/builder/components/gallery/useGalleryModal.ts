import { useState } from 'react';

export const useGalleryModal = () => {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  const openGallery = () => setIsGalleryOpen(true);
  const closeGallery = () => setIsGalleryOpen(false);

  return {
    isGalleryOpen,
    openGallery,
    closeGallery
  };
};