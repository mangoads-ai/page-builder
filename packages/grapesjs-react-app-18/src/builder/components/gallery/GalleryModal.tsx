import React from 'react';
import { useGallery } from './GalleryContext';
import GalleryUpload from './GalleryUpload';
import GalleryGrid from './GalleryGrid';

interface GalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (item: any) => void;
  selectable?: boolean;
}

const GalleryModal: React.FC<GalleryModalProps> = ({ isOpen, onClose, onSelect, selectable = false }) => {
  const { teamId, refreshItems, isLoading } = useGallery();

  if (!isOpen) return null;

  const handleRefresh = () => {
    refreshItems();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center border-b p-4">
          <h2 className="text-xl font-bold">Media Gallery</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-4 border-b">
          <div className="flex flex-col sm:flex-row gap-2 items-center justify-between">
            <div className="text-sm text-gray-600">
              Team ID: {teamId}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleRefresh}
                disabled={isLoading}
                className={`px-3 py-2 rounded text-sm ${
                  isLoading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-gray-500 hover:bg-gray-600 text-white'
                }`}
              >
                {isLoading ? 'Refreshing...' : 'Refresh'}
              </button>
              <GalleryUpload />
            </div>
          </div>
        </div>
        
        <div className="overflow-auto flex-grow">
          <GalleryGrid 
            onSelect={onSelect} 
            selectable={selectable} 
          />
        </div>
        
        <div className="border-t p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default GalleryModal;