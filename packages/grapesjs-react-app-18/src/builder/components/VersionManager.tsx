import { useState, useEffect } from 'react';
import { useEditor } from '@grapesjs/react';
import { BTN_CLS, MAIN_BORDER_COLOR, cx } from '../common';

interface Version {
  id: string;
  timestamp: string;
  createdAt: string;
}

interface VersionManagerProps {
  subdomain: string;
  isOpen: boolean;
  onClose: () => void;
  onVersionLoad: (versionId: string) => void;
}

export default function VersionManager({ subdomain, isOpen, onClose, onVersionLoad }: VersionManagerProps) {
  const editor = useEditor();
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rollingBack, setRollingBack] = useState(false);

  // Load versions when component mounts or subdomain changes
  useEffect(() => {
    if (isOpen && subdomain) {
      loadVersions();
    }
  }, [isOpen, subdomain]);

  const loadVersions = async () => {
    setLoading(true);
    setError('');
    
    try {
      const storage = editor.Storage.getCurrentStorage();
      if (storage && typeof (storage as any).getVersionList === 'function') {
        const versionList = await (storage as any).getVersionList(subdomain);
        setVersions(versionList);
      } else {
        throw new Error('Version management not available');
      }
    } catch (err) {
      console.error('Error loading versions:', err);
      setError('Failed to load versions');
    } finally {
      setLoading(false);
    }
  };

  const handleVersionLoad = async (versionId: string) => {
    try {
      const storage = editor.Storage.getCurrentStorage();
      if (storage && typeof (storage as any).loadVersion === 'function') {
        const versionData = await (storage as any).loadVersion(subdomain, versionId);
        if (versionData && Object.keys(versionData).length > 0) {
          editor.loadProjectData(versionData);
          onVersionLoad(versionId);
          onClose();
        } else {
          throw new Error('Version data is empty');
        }
      } else {
        throw new Error('Version loading not available');
      }
    } catch (err) {
      console.error('Error loading version:', err);
      alert(`Failed to load version: ${(err as Error).message || 'Unknown error'}`);
    }
  };

  const handleRollback = async (versionId: string) => {
    if (!window.confirm(`Are you sure you want to rollback to version ${versionId}? This will make this version the active version for subdomain ${subdomain}.`)) {
      return;
    }
    
    setRollingBack(true);
    try {
      const storage = editor.Storage.getCurrentStorage();
      if (storage && typeof (storage as any).rollbackToVersion === 'function') {
        // Perform rollback in Firestore
        const projectData = await (storage as any).rollbackToVersion(subdomain, versionId);
        
        // Also trigger a publish to make this version live
        // Get current project data for versioning
        const zipBlob = await generateZipForRollback();
        
        // Create FormData to send the ZIP file
        const formData = new FormData();
        formData.append('zip', zipBlob, `${subdomain}.zip`);

        // Send to backend service with version ID
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'}/publish/${subdomain}?versionId=${versionId}`, 
          {
            method: 'POST',
            body: formData
          }
        );

        if (response.ok) {
          alert(`Successfully rolled back to version ${versionId}! The site has been updated.`);
          // Refresh the version list
          loadVersions();
        } else {
          throw new Error(`Failed to publish rollback: ${response.statusText}`);
        }
      } else {
        throw new Error('Rollback functionality not available');
      }
    } catch (err) {
      console.error('Error rolling back version:', err);
      alert(`Failed to rollback to version: ${(err as Error).message || 'Unknown error'}`);
    } finally {
      setRollingBack(false);
    }
  };

  // Simplified ZIP generation for rollback based on the existing generateZip function
  const generateZipForRollback = (): Promise<Blob> => {
    console.log(`[GenerateZipForRollback] Starting ZIP generation using GrapesJS export`);
    return new Promise((resolve, reject) => {
      try {
        // Import JSZip dynamically
        import('jszip').then((JSZip) => {
          const zip = new JSZip.default(); // JSZip is exported as default in the module

          // Get all pages from the editor
          const pages = editor.Pages.getAll();
          console.log(`[GenerateZipForRollback] Found ${pages.length} pages`);

          // Get the editor's CSS (shared across all pages)
          let css = editor.getCss();

          console.log(`[GenerateZipForRollback] Original CSS:`, css);

          // Get all styles from the editor to ensure we capture carousel CSS
          const allStyles = editor.getStyle();
          let carouselCss = '';

          // Look for carousel-specific styles
          if (Array.isArray(allStyles)) {
            carouselCss = allStyles.filter((style: string) =>
              style.includes('gjs-carousel')
            ).join('\n');
          }

          console.log(`[GenerateZipForRollback] Carousel CSS from getStyle():`, carouselCss);

          // Also get the custom CSS from the editor's canvas
          const customCss = Array.from(editor.Canvas.getDocument().styleSheets)
            .map(sheet => {
              try {
                return Array.from(sheet.cssRules).map(rule => rule.cssText).join('\n');
              } catch (e) {
                console.warn('Could not access stylesheet rules:', e);
                return '';
              }
            })
            .join('\n');

          console.log(`[GenerateZipForRollback] Custom CSS from canvas:`, customCss);

          // Make sure we include the carousel CSS from the style.css file
          const carouselStyles = `/* Carousel Component Styles */
.gjs-carousel-component {
  position: relative;
  width: 100%;
  overflow: hidden;
  height: 400px !important;
  display: block !important;
}

.gjs-carousel-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 0.5rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  display: block !important;
}

.gjs-carousel-slides {
  position: relative;
  width: 100%;
  height: 100%;
  display: block !important;
}

.gjs-carousel-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: none !important;
}

.gjs-carousel-slide.active {
  display: block !important;
}

.gjs-carousel-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.gjs-carousel-controls {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  z-index: 10;
  pointer-events: none; /* Allow clicks to pass through to content */
}

.gjs-carousel-prev,
.gjs-carousel-next {
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border-radius: 9999px;
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  cursor: pointer;
  border: none;
  padding: 0;
  pointer-events: auto; /* Enable clicks only on the buttons */
}

.gjs-carousel-prev:hover,
.gjs-carousel-next:hover {
  background-color: rgba(0, 0, 0, 0.75);
  transform: scale(1.05);
}

.gjs-carousel-indicators {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 0.5rem;
  z-index: 10;
}

.gjs-carousel-indicator {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 9999px;
  background-color: rgba(255, 255, 255, 0.5);
  transition: all 0.3s ease;
  cursor: pointer;
  border: none;
  padding: 0;
}

.gjs-carousel-indicator:hover,
.gjs-carousel-indicator.active {
  background-color: rgba(255, 255, 255, 1);
  transform: scale(1.2);
}

.gjs-carousel-indicator.active {
  background-color: white !important;
}

/* Ensure carousel works in exported sites */
.gjs-carousel-component * {
  box-sizing: border-box;
}

/* Fix for SVG icons */
.gjs-carousel-prev svg,
.gjs-carousel-next svg {
  width: 1.5rem;
  height: 1.5rem;
}

/* Dynamic Banner Carousel Component Styles */
.gjs-dynamic-banner-carousel-component {
  position: relative;
  width: 100%;
  overflow: hidden;
  height: 500px !important;
  display: block !important;
}

.gjs-dynamic-banner-carousel-container {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 0.5rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  height: 100%;
  display: block !important;
}

.gjs-dynamic-banner-carousel-slides {
  position: relative;
  width: 100%;
  height: 100%;
  display: block !important;
}

.gjs-dynamic-banner-carousel-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: none !important;
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
}

.gjs-dynamic-banner-carousel-slide.active {
  display: block !important;
}

.gjs-dynamic-banner-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 2rem;
  background: rgba(0, 0, 0, 0.4);
  color: white;
  z-index: 10;
}

.gjs-dynamic-banner-title {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.gjs-dynamic-banner-subtitle {
  font-size: 1.25rem;
  margin-bottom: 1.5rem;
  max-width: 600px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.gjs-dynamic-banner-controls {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  z-index: 20;
  pointer-events: none; /* Allow clicks to pass through to content */
}

.gjs-dynamic-banner-cta {
  pointer-events: auto; /* Enable clicks on CTA buttons */
}

.gjs-dynamic-banner-carousel-prev,
.gjs-dynamic-banner-carousel-next {
  background-color: rgba(0, 0, 0, 0.5) !important;
  color: white !important;
  border-radius: 9999px;
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  cursor: pointer;
  border: none;
  padding: 0;
  z-index: 20;
  pointer-events: auto; /* Enable clicks only on the buttons */
}

.gjs-dynamic-banner-carousel-prev:hover,
.gjs-dynamic-banner-carousel-next:hover {
  background-color: rgba(0, 0, 0, 0.75) !important;
  transform: scale(1.05);
}

.gjs-dynamic-banner-carousel-indicators {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 0.5rem;
  z-index: 20;
}

.gjs-dynamic-banner-carousel-indicator {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 9999px;
  background-color: rgba(255, 255, 255, 0.5);
  transition: all 0.3s ease;
  cursor: pointer;
  border: none;
  padding: 0;
}

.gjs-dynamic-banner-carousel-indicator:hover,
.gjs-dynamic-banner-carousel-indicator.active {
  background-color: rgba(255, 255, 255, 1) !important;
  transform: scale(1.2);
}

.gjs-dynamic-banner-carousel-indicator.active {
  background-color: white !important;
}

/* Ensure carousel works in exported sites */
.gjs-dynamic-banner-carousel-component * {
  box-sizing: border-box;
}

/* Social Stories Component Styles */
.gjs-social-stories-component {
  width: 100%;
  min-height: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px;
  background-color: #f5f5f5;
}

.gjs-social-stories-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-family: Arial, sans-serif;
}

.gjs-social-stories-placeholder div {
  text-align: center;
}

.live2-container {
  width: 100%;
}

/* Social Wall Component Styles */
.gjs-social-wall-component {
  width: 100%;
  min-height: 400px;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px;
}

/* Ensure social components work in exported sites */
.gjs-social-stories-component *,
.gjs-social-wall-component * {
  box-sizing: border-box;
}`;


          // Combine the CSS - include carousel CSS specifically
          // Use a Set to avoid duplicate CSS rules
          const cssSet = new Set([css, carouselCss, customCss, carouselStyles].filter(Boolean));
          const combinedCss = Array.from(cssSet).join('\n\n');

          console.log(`[GenerateZipForRollback] Combined CSS:`, combinedCss);

          // Generate HTML files for each page
          pages.forEach((page, index) => {
            const pageId = page.getId();
            const pageName = page.getName() || `page-${pageId}`;
            console.log(`[GenerateZipForRollback] Processing page: ${pageName} (${pageId})`);

            // Select the page to get its content
            editor.Pages.select(page);

            // Get the page's HTML content
            let html = '';
            try {
              const canvasDoc = editor.Canvas.getDocument();
              if (canvasDoc && canvasDoc.body) {
                // Get the full body content including script tags
                html = canvasDoc.body.innerHTML;
              }
            } catch (e) {
              console.warn('Could not access canvas document, falling back to editor.getHtml()', e);
            }

            // Fallback to editor.getHtml() if we couldn't get canvas content
            if (!html) {
              html = editor.getHtml();
            }

            // Reset Live2 component attributes for proper initialization in exported version
            if (html) {
              // Reset data-live2-picked-up and data-live2-loaded attributes to "0" for all Live2 components
              html = html.replace(/data-live2-picked-up="1"/g, 'data-live2-picked-up="0"');
              html = html.replace(/data-live2-loaded="1"/g, 'data-live2-loaded="0"');

              // Also reset other Live2 component attributes
              html = html.replace(/data-live2-social-wall-picked-up="1"/g, 'data-live2-social-wall-picked-up="0"');
              html = html.replace(/data-live2-social-wall-loaded="1"/g, 'data-live2-social-wall-loaded="0"');
              html = html.replace(/data-live2-l1-branching-picked-up="1"/g, 'data-live2-l1-branching-picked-up="0"');
              html = html.replace(/data-live2-l1-branching-loaded="1"/g, 'data-live2-l1-branching-loaded="0"');
            }

            // Remove the navigation bar creation code - we don't want it anymore
            // Add basic HTML structure if missing
            if (!html.startsWith('<!DOCTYPE')) {
              // Get page settings if they exist
              const pageSettings = (page as any).settings || {};
              
              // Build meta tags from page settings
              let metaTags = '';
              if (pageSettings.description) {
                metaTags += `    <meta name="description" content="${pageSettings.description}">\n`;
              }
              if (pageSettings.keywords) {
                metaTags += `    <meta name="keywords" content="${pageSettings.keywords}">\n`;
              }
              
              // Add social media meta tags
              if (pageSettings.socialTitle) {
                metaTags += `    <meta property="og:title" content="${pageSettings.socialTitle}">\n`;
                metaTags += `    <meta name="twitter:title" content="${pageSettings.socialTitle}">\n`;
              }
              if (pageSettings.socialDescription) {
                metaTags += `    <meta property="og:description" content="${pageSettings.socialDescription}">\n`;
                metaTags += `    <meta name="twitter:description" content="${pageSettings.socialDescription}">\n`;
              }
              if (pageSettings.socialImage) {
                metaTags += `    <meta property="og:image" content="${pageSettings.socialImage}">\n`;
                metaTags += `    <meta name="twitter:image" content="${pageSettings.socialImage}">\n`;
              }
              
              // Add favicon if specified
              let faviconLink = '';
              if (pageSettings.favicon) {
                faviconLink = `    <link rel="icon" href="${pageSettings.favicon}">\n`;
              }
              
              // Determine page title (use settings title or page name)
              const pageTitle = pageSettings.title || pageName;
              
              // Add custom head HTML if specified
              let customHeadHtml = '';
              if (pageSettings.customHead) {
                customHeadHtml = `    ${pageSettings.customHead}\n`;
              }
              
              // Add custom body HTML if specified
              let customBodyHtml = '';
              if (pageSettings.customBody) {
                // Insert custom body HTML before closing body tag
                html = html.replace(/(<\/body>)/, `${pageSettings.customBody}\n$1`);
              }
              
              html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
${faviconLink ? faviconLink : '    <link rel="icon" href="data:,">\n'}    <title>${pageTitle}</title>
${metaTags}${customHeadHtml}    <link rel="stylesheet" href="./style.css">
  </head>
  ${html.includes('<body') ? html : `<body>\n${html}\n</body>`}
</html>`;
            }

            // Add the page to the ZIP
            const fileName = index === 0 ? 'index.html' : `page-${pageId}.html`;
            zip.file(fileName, html);
            console.log(`[GenerateZipForRollback] Added file: ${fileName}`);
          });

          // Add the CSS file to the ZIP
          zip.file('style.css', combinedCss || '');
          console.log(`[GenerateZipForRollback] Added style.css`);

          // Generate the ZIP blob
          zip.generateAsync({ type: 'blob' }).then((blob) => {
            console.log(`[GenerateZipForRollback] Generated ZIP blob, size: ${blob.size} bytes`);
            resolve(blob);
          }).catch((error) => {
            console.error(`[GenerateZipForRollback] Error generating ZIP:`, error);
            reject(error);
          });
        }).catch((error) => {
          console.error(`[GenerateZipForRollback] Error importing JSZip:`, error);
          reject(error);
        });
      } catch (error) {
        console.error(`[GenerateZipForRollback] Unexpected error:`, error);
        reject(error);
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="p-6 flex-shrink-0">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Version Management</h3>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <p className="text-sm text-gray-600 mb-4">
            Manage versions for subdomain: <span className="font-medium">{subdomain}</span>
          </p>
          
          <button
            onClick={loadVersions}
            className={cx(BTN_CLS, 'text-sm mb-4')}
          >
            Refresh Versions
          </button>
        </div>
        
        <div className="overflow-y-auto flex-grow px-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}
          
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : versions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No versions found for this subdomain</p>
            </div>
          ) : (
            <div className="space-y-3 pb-6">
              {versions.map((version) => (
                <div 
                  key={version.id} 
                  className={cx('border rounded-md p-4', MAIN_BORDER_COLOR)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-medium text-gray-900">{version.id}</h4>
                      <p className="text-sm text-gray-500">
                        Created: {new Date(version.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleVersionLoad(version.id)}
                        className={cx(BTN_CLS, 'bg-indigo-600 text-white hover:bg-indigo-700')}
                      >
                        Load Version
                      </button>
                      <button
                        onClick={() => handleRollback(version.id)}
                        disabled={rollingBack}
                        className={cx(BTN_CLS, 'bg-red-600 text-white hover:bg-red-700', rollingBack && 'opacity-50 cursor-not-allowed')}
                      >
                        {rollingBack ? 'Rolling Back...' : 'Rollback'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="p-6 flex-shrink-0 border-t border-gray-200">
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className={cx(BTN_CLS, MAIN_BORDER_COLOR, 'text-gray-700')}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}