import React, { useState } from 'react';
import { useGallery, GalleryModal } from './gallery';

const GalleryExample: React.FC = () => {
  const { items, teamId } = useGallery();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const handleSelectItem = (item: any) => {
    setSelectedItem(item);
    setIsModalOpen(false);
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Gallery Example</h1>
      
      <div className="mb-4">
        <p className="mb-2">Current Team ID: {teamId || 'Not set'}</p>
        <p className="mb-2">Total Items in Gallery: {items.length}</p>
      </div>
      
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 mb-4"
      >
        Open Gallery
      </button>
      
      {selectedItem && (
        <div className="mt-4">
          <h2 className="text-xl font-semibold mb-2">Selected Item</h2>
          <div className="border rounded p-4">
            {selectedItem.type === 'image' && (
              <img 
                src={selectedItem.url} 
                alt={selectedItem.name}
                className="max-w-full h-auto"
              />
            )}
            <p className="mt-2"><strong>Name:</strong> {selectedItem.name}</p>
            <p><strong>Type:</strong> {selectedItem.type}</p>
            <p><strong>Size:</strong> {selectedItem.size} bytes</p>
          </div>
        </div>
      )}
      
      <GalleryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleSelectItem}
        selectable={true}
      />
    </div>
  );
};

export default GalleryExample;