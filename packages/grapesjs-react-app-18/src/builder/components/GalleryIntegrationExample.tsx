import React, { useState } from 'react';
import { useGallery, GalleryModal } from './gallery';

/**
 * Example component showing how to integrate the gallery with other components
 * This demonstrates:
 * 1. How to open the gallery modal
 * 2. How to handle item selection
 * 3. How to display selected items
 */
const GalleryIntegrationExample: React.FC = () => {
  const { items, teamId } = useGallery();
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const handleOpenGallery = () => {
    setIsGalleryOpen(true);
  };

  const handleCloseGallery = () => {
    setIsGalleryOpen(false);
  };

  const handleSelectItem = (item: any) => {
    setSelectedItem(item);
    setIsGalleryOpen(false);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Gallery Integration Example</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Gallery Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Current Team ID</p>
            <p className="text-lg font-medium">{teamId}</p>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total Media Items</p>
            <p className="text-lg font-medium">{items.length}</p>
          </div>
        </div>
        
        <button
          onClick={handleOpenGallery}
          className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          Open Media Gallery
        </button>
      </div>
      
      {selectedItem && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Selected Media</h2>
          
          <div className="flex flex-col md:flex-row gap-6">
            <div className="md:w-1/2">
              {selectedItem.type === 'image' && (
                <img 
                  src={selectedItem.url} 
                  alt={selectedItem.name}
                  className="w-full h-auto rounded-lg shadow-md"
                />
              )}
              
              {selectedItem.type === 'video' && (
                <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-2">▶️</div>
                    <p className="text-gray-700 font-medium">Video Preview</p>
                  </div>
                </div>
              )}
              
              {selectedItem.type === 'document' && (
                <div className="w-full h-64 bg-blue-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-2">📄</div>
                    <p className="text-gray-700 font-medium">Document</p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="md:w-1/2">
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500">File Name</p>
                  <p className="font-medium">{selectedItem.name}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">File Type</p>
                  <p className="font-medium capitalize">{selectedItem.type}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">File Size</p>
                  <p className="font-medium">{selectedItem.size} bytes</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Upload Date</p>
                  <p className="font-medium">
                    {selectedItem.uploadedAt.toLocaleDateString()} at {selectedItem.uploadedAt.toLocaleTimeString()}
                  </p>
                </div>
                
                <div className="pt-4">
                  <p className="text-sm text-gray-500 mb-2">Media URL</p>
                  <div className="bg-gray-100 p-3 rounded-lg break-words">
                    <p className="text-sm font-mono">{selectedItem.url}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">How to Use the Gallery</h2>
        
        <div className="prose max-w-none">
          <ol className="list-decimal pl-5 space-y-2">
            <li>The Team ID is hardcoded to: <code className="bg-gray-100 px-1 rounded">674da677f33396c748c76ea9</code></li>
            <li>Click "Open Media Gallery" to open the gallery modal</li>
            <li>Upload media files using the upload button in the gallery</li>
            <li>Select any media item to use it in your components</li>
            <li>The selected media information will appear above</li>
          </ol>
          
          <h3 className="text-lg font-medium mt-6 mb-3">Integration Guide</h3>
          <p>
            To integrate the gallery into your components:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Wrap your app with the <code className="bg-gray-100 px-1 rounded">GalleryProvider</code></li>
            <li>Use the <code className="bg-gray-100 px-1 rounded">useGallery</code> hook to access gallery state</li>
            <li>Use <code className="bg-gray-100 px-1 rounded">GalleryModal</code> to display the gallery UI</li>
            <li>Handle item selection with the <code className="bg-gray-100 px-1 rounded">onSelect</code> prop</li>
          </ul>
        </div>
      </div>
      
      <GalleryModal
        isOpen={isGalleryOpen}
        onClose={handleCloseGallery}
        onSelect={handleSelectItem}
        selectable={true}
      />
    </div>
  );
};

export default GalleryIntegrationExample;