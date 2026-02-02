export interface GalleryItem {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video' | 'document' | 'other';
  size: number;
  uploadedAt: Date;
}

export type GalleryItemType = 'image' | 'video' | 'document' | 'other';