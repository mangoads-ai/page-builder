import React from 'react';
import { useGallery } from './GalleryContext';
import { formatBytes } from './utils';

interface GalleryGridProps {
  onSelect?: (item: any) => void;
  selectable?: boolean;
}

const GalleryGrid: React.FC<GalleryGridProps> = ({ onSelect, selectable = false }) => {
  const { items, isLoading, error } = useGallery();

  if (isLoading) {
    return (
      <div className="text-center py-10 text-gray-500">
        Loading media files...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10 text-red-500">
        Error loading media files: {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500">
        No media uploaded yet. Upload some files to get started.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4">
      {items.map((item) => (
        <div 
          key={item.id}
          className={`relative group border rounded-lg overflow-hidden ${
            selectable ? 'cursor-pointer hover:border-blue-500' : ''
          }`}
          onClick={() => selectable && onSelect && onSelect(item)}
        >
          {item.type === 'image' && (
            <img 
              src={item.url} 
              alt={item.name}
              className="w-full h-32 object-cover"
              onError={(e) => {
                // If the image fails to load, show a placeholder
                const target = e.target as HTMLImageElement;
                target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2NjYyIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1zaXplPSIxMiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlPC90ZXh0Pjwvc3ZnPg==';
              }}
            />
          )}
          
          {item.type === 'video' && (
            <div className="w-full h-32 bg-gray-200 flex items-center justify-center">
              <div className="text-gray-500">Video</div>
            </div>
          )}
          
          {item.type === 'document' && (
            <div className="w-full h-32 bg-blue-100 flex items-center justify-center">
              <div className="text-blue-500">Document</div>
            </div>
          )}
          
          {item.type === 'other' && (
            <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
              <div className="text-gray-500">File</div>
            </div>
          )}
          
          <div className="p-2">
            <div className="text-xs font-medium truncate">{item.name}</div>
            <div className="text-xs text-gray-500">{formatBytes(item.size)}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default GalleryGrid;