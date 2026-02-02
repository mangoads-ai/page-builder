import { useState } from 'react';
import { useEditor } from '@grapesjs/react';
import { BTN_CLS, MAIN_BORDER_COLOR, cx } from '../common';
import VersionManager from './VersionManager';

interface PublishModalProps {
  open: boolean;
  onClose: () => void;
  onPublish: (subdomain: string) => void;
  isPublishing: boolean;
}

export default function PublishModal({ open, onClose, onPublish, isPublishing }: PublishModalProps) {
  const editor = useEditor();
  const [subdomain, setSubdomain] = useState('');
  const [error, setError] = useState('');
  const [isVersionManagerOpen, setIsVersionManagerOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate subdomain
    if (!subdomain.trim()) {
      setError('Subdomain is required');
      return;
    }
    
    // Check for invalid characters
    const validSubdomain = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
    if (!validSubdomain.test(subdomain)) {
      setError('Subdomain can only contain lowercase letters, numbers, and hyphens. Must start and end with a letter or number.');
      return;
    }
    
    setError('');
    onPublish(subdomain);
  };

  const handleVersionLoad = (versionId: string) => {
    console.log(`Loaded version ${versionId} for subdomain ${subdomain}`);
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Publish to Subdomain</h3>
              <button 
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
                disabled={isPublishing}
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="subdomain" className="block text-sm font-medium text-gray-700 mb-1">
                  Subdomain
                </label>
                <div className="flex">
                  <input
                    type="text"
                    id="subdomain"
                    value={subdomain}
                    onChange={(e) => setSubdomain(e.target.value.toLowerCase())}
                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-l-md border border-gray-300 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900"
                    placeholder="Enter subdomain"
                    disabled={isPublishing}
                  />
                  <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                    .mangoads.ai
                  </span>
                </div>
                {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
                <p className="mt-2 text-sm text-gray-500">
                  Your site will be available at https://{subdomain || 'your-subdomain'}.mangoads.ai
                </p>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsVersionManagerOpen(true)}
                  className={cx(BTN_CLS, MAIN_BORDER_COLOR, 'text-gray-700')}
                  disabled={isPublishing || !subdomain.trim()}
                >
                  Manage Versions
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className={cx(BTN_CLS, MAIN_BORDER_COLOR, 'text-gray-700')}
                  disabled={isPublishing}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={cx(BTN_CLS, 'bg-indigo-600 text-white hover:bg-indigo-700', isPublishing && 'opacity-50 cursor-not-allowed')}
                  disabled={isPublishing}
                >
                  {isPublishing ? 'Publishing...' : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      
      <VersionManager
        subdomain={subdomain}
        isOpen={isVersionManagerOpen}
        onClose={() => setIsVersionManagerOpen(false)}
        onVersionLoad={handleVersionLoad}
      />
    </>
  );
}