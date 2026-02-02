import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { GalleryItem } from './types';

export interface GalleryContextType {
  items: GalleryItem[];
  teamId: string | null;
  setTeamId: (id: string) => void;
  addItems: (items: GalleryItem[]) => void;
  removeItem: (id: string) => void;
  isLoading: boolean;
  error: string | null;
  refreshItems: () => void;
}

const GalleryContext = createContext<GalleryContextType | undefined>(undefined);

export const GalleryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [teamId, setTeamId] = useState<string | null>('674da677f33396c748c76ea9'); // Hardcoded team ID
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Function to fetch items from GCS
  const fetchItems = useCallback(async () => {
    if (!teamId) return;

    setIsLoading(true);
    setError(null);

    try {
      console.log(`Fetching gallery items for team: ${teamId}`);
      const response = await fetch(`http://localhost:3002/gallery/list/${teamId}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch gallery items: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      console.log('Received gallery data:', data);
      
      if (data.success) {
        setItems(data.items || []);
      } else {
        throw new Error(data.error || 'Failed to fetch gallery items');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('Error fetching gallery items:', err);
      // Set items to empty array on error to clear any previous state
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [teamId]);

  // Fetch items when teamId changes
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const addItems = useCallback((newItems: GalleryItem[]) => {
    setItems(prevItems => [...newItems, ...prevItems]);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== id));
  }, []);

  const refreshItems = useCallback(() => {
    fetchItems();
  }, [fetchItems]);

  const value = {
    items,
    teamId,
    setTeamId,
    addItems,
    removeItem,
    isLoading,
    error,
    refreshItems
  };

  return (
    <GalleryContext.Provider value={value}>
      {children}
    </GalleryContext.Provider>
  );
};

export const useGallery = () => {
  const context = useContext(GalleryContext);
  if (context === undefined) {
    throw new Error('useGallery must be used within a GalleryProvider');
  }
  return context;
};