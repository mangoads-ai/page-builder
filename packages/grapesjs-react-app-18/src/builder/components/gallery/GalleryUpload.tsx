import React, { useState, useCallback, useRef } from 'react';
import { useGallery } from './GalleryContext';
import { getFileExtension, getFileType, generateUniqueId } from './utils';

const GalleryUpload: React.FC = () => {
  const { teamId, addItems } = useGallery();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!teamId) {
      setError('Team ID is required for uploads');
      return;
    }

    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      const newItems = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileName = file.name;
        const fileExtension = getFileExtension(fileName);
        
        if (!fileExtension) {
          throw new Error(`Invalid file extension for ${fileName}`);
        }

        // Upload to the backend
        try {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('teamId', teamId);
          formData.append('fileName', fileName);

          const response = await fetch('http://localhost:3002/gallery/upload', {
            method: 'POST',
            body: formData
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Upload failed');
          }

          const result = await response.json();
          
          const newItem = {
            id: generateUniqueId(),
            name: result.fileName,
            url: result.url,
            type: result.fileType as any,
            size: result.fileSize,
            uploadedAt: new Date()
          };
          
          newItems.push(newItem);
          
          // Simulate progress
          setUploadProgress(Math.round(((i + 1) / files.length) * 100));
        } catch (err: any) {
          console.error(`Error uploading file ${fileName}:`, err);
          throw new Error(`Failed to upload file ${fileName}: ${err.message || err}`);
        }
      }
      
      // Add all items to the gallery
      addItems(newItems);
      
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: any) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [teamId, addItems]);

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="gallery-upload">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.json"
        className="hidden"
      />
      
      <button
        onClick={triggerFileSelect}
        disabled={isUploading || !teamId}
        className={`px-4 py-2 rounded ${
          isUploading || !teamId 
            ? 'bg-gray-400 cursor-not-allowed' 
            : 'bg-blue-500 hover:bg-blue-600 text-white'
        }`}
      >
        {isUploading ? `Uploading... ${uploadProgress}%` : 'Upload Media'}
      </button>
      
      {error && (
        <div className="mt-2 text-red-500 text-sm">
          Error: {error}
        </div>
      )}
      
      {isUploading && (
        <div className="mt-2 w-full bg-gray-200 rounded-full h-2.5">
          <div 
            className="bg-blue-600 h-2.5 rounded-full" 
            style={{ width: `${uploadProgress}%` }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default GalleryUpload;