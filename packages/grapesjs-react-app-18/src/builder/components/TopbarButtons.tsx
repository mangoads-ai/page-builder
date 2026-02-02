import { useEditor } from '@grapesjs/react';
import { mdiArrowULeftTop, mdiArrowURightTop, mdiBorderRadius, mdiDownload, mdiFullscreen, mdiXml, mdiCloudUpload, mdiImageMultiple } from '@mdi/js';
import Icon from '@mdi/react';
import { useEffect, useState } from 'react';
import { BTN_CLS, MAIN_BORDER_COLOR, ICON_SIZES, cx } from '../common';
import PublishModal from './PublishModal';
import { GalleryModal, useGalleryModal } from './gallery';

// Define currently supported component types
const SUPPORTED_COMPONENT_TYPES = [
  'wrapper',
  'text',
  'image',
  'video',
  'link',
  'form',
  'input',
  'textarea',
  'button',
  'label',
  'checkbox',
  'radio',
  'select',
  'option',
  'map',
  'carousel',
  'social-wall',
  'navbar',
  'custom-navbar',
  'banner',
  'car-model-grid',
  'certified-used-cars',
  'footer',
  'promotional-section',
  'service-financing',
  'social-stories',
  'testimonial-section',
  'vehicle-showcase'
];

// Function to filter CSS to remove styles for unsupported components
const filterUnsupportedStyles = (css: string): string => {
  if (!css) return css;

  // Split CSS into rules
  const rules = css.split('}');

  // Filter out rules that target unsupported components
  const filteredRules = rules.filter(rule => {
    if (!rule.trim()) return false;

    // Extract the selector part (before the opening brace)
    const selectorMatch = rule.match(/^([^{\n\r]*){/);
    if (selectorMatch) {
      const selector = selectorMatch[1].trim();

      // Check for component-specific selectors
      if (selector.includes('gjs-')) {
        // Extract component type from selector
        const componentMatch = selector.match(/\.gjs-([a-zA-Z0-9-]+)-component/);
        if (componentMatch && componentMatch[1]) {
          const componentType = componentMatch[1].toLowerCase().replace(/-/g, '');
          const isSupported = SUPPORTED_COMPONENT_TYPES.includes(componentType);
          console.log(`Filtering CSS rule for selector: ${selector}, component type: ${componentType}, supported: ${isSupported}`);
          // Always allow carousel components
          if (componentType === 'carousel') {
            return true;
          }
          return isSupported;
        }

        // Keep rules that target general gjs classes
        return true;
      }

      // Keep rules that don't target components
      return true;
    }

    return true;
  }).map(rule => rule.trim() ? rule + '}' : '').filter(rule => rule);

  return filteredRules.join('\n');
};

interface CommandButton {
  id: string;
  iconPath: string;
  options?: Record<string, any>;
  disabled?: () => boolean;
}

export default function TopbarButtons({ className }: React.HTMLAttributes<HTMLDivElement>) {
  const editor = useEditor();
  const [, setUpdateCounter] = useState(0);
  const { UndoManager, Commands } = editor;
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const { isGalleryOpen, openGallery, closeGallery } = useGalleryModal();

  const cmdButtons: CommandButton[] = [
    {
      id: 'core:component-outline',
      iconPath: mdiBorderRadius
    },
    {
      id: 'core:fullscreen',
      iconPath: mdiFullscreen,
      options: { target: '#root' }
    },
    {
      id: 'core:open-code',
      iconPath: mdiXml
    },
    {
      id: 'gjs-export-zip',
      iconPath: mdiDownload
    },
    {
      id: 'publish-site',
      iconPath: mdiCloudUpload
    },
    {
      id: 'open-gallery',
      iconPath: mdiImageMultiple
    },
    {
      id: 'core:undo',
      iconPath: mdiArrowULeftTop,
      disabled: () => !UndoManager.hasUndo()
    },
    {
      id: 'core:redo',
      iconPath: mdiArrowURightTop,
      disabled: () => !UndoManager.hasRedo()
    }
  ];

  useEffect(() => {
    const cmdEvent = 'run stop';
    const updateEvent = 'update';
    const updateCounter = () => setUpdateCounter(value => value + 1);

    const onCommand = (id: string) => {
      cmdButtons.find(btn => btn.id === id) && updateCounter();
    };

    editor.on(cmdEvent, onCommand);
    editor.on(updateEvent, updateCounter);

    return () => {
      editor.off(cmdEvent, onCommand);
      editor.off(updateEvent, updateCounter);
    };
  }, []);

  // Function to generate ZIP using GrapesJS export plugin
  const generateZip = (): Promise<Blob> => {
    console.log(`[GenerateZip] Starting ZIP generation using GrapesJS export`);
    return new Promise((resolve, reject) => {
      try {
        // Create a custom export implementation that doesn't rely on saveAs
        console.log(`[GenerateZip] Creating custom export implementation`);

        // Get all pages from the editor
        const pages = editor.Pages.getAll();
        console.log(`[GenerateZip] Found ${pages.length} pages`);

        // Get the editor's CSS (shared across all pages)
        let css = editor.getCss();

        console.log(`[GenerateZip] Original CSS:`, css);

        // Get all styles from the editor to ensure we capture carousel CSS
        const allStyles = editor.getStyle();
        let carouselCss = '';

        // Look for carousel-specific styles
        if (Array.isArray(allStyles)) {
          carouselCss = allStyles.filter((style: string) =>
            style.includes('gjs-carousel')
          ).join('\n');
        }

        console.log(`[GenerateZip] Carousel CSS from getStyle():`, carouselCss);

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

        console.log(`[GenerateZip] Custom CSS from canvas:`, customCss);

        // Add JavaScript for carousel functionality
        const carouselScript = `
<script>
  document.addEventListener('DOMContentLoaded', function() {
    // Initialize all carousels
    const carousels = document.querySelectorAll('.gjs-carousel-component, .gjs-dynamic-banner-carousel-component');
    
    carousels.forEach(carousel => {
      const slides = Array.from(carousel.querySelectorAll('.gjs-carousel-slide, .gjs-dynamic-banner-carousel-slide'));
      const indicators = Array.from(carousel.querySelectorAll('.gjs-carousel-indicator, .gjs-dynamic-banner-carousel-indicator'));
      const prevBtn = carousel.querySelector('.gjs-carousel-prev, .gjs-dynamic-banner-carousel-prev');
      const nextBtn = carousel.querySelector('.gjs-carousel-next, .gjs-dynamic-banner-carousel-next');
      
      if (!slides.length || !indicators.length) return;
      
      let currentIndex = 0;
      let intervalId = null;
      
      // Navigation functions
      function showSlide(index) {
        console.log('Showing slide', index);
        // Hide all slides
        slides.forEach(slide => {
          slide.classList.remove('active');
        });
        
        // Show the selected slide
        if (slides[index]) {
          slides[index].classList.add('active');
        }
        
        // Update indicators
        indicators.forEach((indicator, i) => {
          if (i === index) {
            indicator.classList.add('active');
          } else {
            indicator.classList.remove('active');
          }
        });
        
        currentIndex = index;
      }
      
      function nextSlide() {
        const nextIndex = (currentIndex + 1) % slides.length;
        showSlide(nextIndex);
      }
      
      function prevSlide() {
        const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
        showSlide(prevIndex);
      }
      
      function gotoSlide(index) {
        showSlide(index);
      }
      
      // Add event listeners
      if (prevBtn) {
        prevBtn.onclick = prevSlide;
      }
      if (nextBtn) {
        nextBtn.onclick = nextSlide;
      }
      
      indicators.forEach((indicator, i) => {
        indicator.onclick = () => gotoSlide(i);
      });
      
      // Initialize carousel
      showSlide(0);
    });
  });
</script>`;

        // Add JavaScript for social components
        const socialComponentsScript = `
<script>
  // Function to initialize social components
  function initializeSocialComponents() {
    // Reset all Live2 component attributes to ensure proper initialization
    const live2Components = document.querySelectorAll('[data-live2-embed], [data-live2-social-wall-embed], [data-live2-l1-branching-embed]');
    live2Components.forEach(component => {
      // Reset picked-up and loaded attributes to ensure re-initialization
      if (component.hasAttribute('data-live2-picked-up')) {
        component.setAttribute('data-live2-picked-up', '0');
      }
      if (component.hasAttribute('data-live2-loaded')) {
        component.setAttribute('data-live2-loaded', '0');
      }
      if (component.hasAttribute('data-live2-social-wall-picked-up')) {
        component.setAttribute('data-live2-social-wall-picked-up', '0');
      }
      if (component.hasAttribute('data-live2-social-wall-loaded')) {
        component.setAttribute('data-live2-social-wall-loaded', '0');
      }
      if (component.hasAttribute('data-live2-l1-branching-picked-up')) {
        component.setAttribute('data-live2-l1-branching-picked-up', '0');
      }
      if (component.hasAttribute('data-live2-l1-branching-loaded')) {
        component.setAttribute('data-live2-l1-branching-loaded', '0');
      }
      
      // Ensure the component has the required structure
      if (!component.querySelector('.live2-container')) {
        const container = document.createElement('div');
        container.className = 'live2-container';
        component.appendChild(container);
      }
    });
    
    // Load and initialize Live2 SDK for social stories
    function loadSocialStoriesSDK() {
      if (document.querySelector('script[src="https://cdn.live2.ai/assets/sdk/latest/live2ai-embed-sdk.js"]')) {
        // Script already exists, initialize if SDK is available
        if (window.Live2 && typeof window.Live2.init === 'function') {
          setTimeout(() => window.Live2.init(), 100);
        }
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://cdn.live2.ai/assets/sdk/latest/live2ai-embed-sdk.js';
      script.onload = function() {
        if (window.Live2 && typeof window.Live2.init === 'function') {
          setTimeout(() => window.Live2.init(), 100);
        }
      };
      document.head.appendChild(script);
    }
    
    // Load and initialize Live2 SDK for social walls
    function loadSocialWallSDK() {
      if (document.querySelector('script[src="https://cdn.live2.ai/assets/social-wall-sdk/latest/live2ai-embed-sdk.js"]')) {
        // Script already exists, initialize if SDK is available
        if (window.Live2 && window.Live2.SocialWall && typeof window.Live2.SocialWall.init === 'function') {
          setTimeout(() => window.Live2.SocialWall.init(), 100);
        }
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://cdn.live2.ai/assets/social-wall-sdk/latest/live2ai-embed-sdk.js';
      script.onload = function() {
        if (window.Live2 && window.Live2.SocialWall && typeof window.Live2.SocialWall.init === 'function') {
          setTimeout(() => window.Live2.SocialWall.init(), 100);
        }
      };
      document.head.appendChild(script);
    }
    
    // Load and initialize Live2 SDK for branching components
    function loadBranchingSDK() {
      if (document.querySelector('script[src="https://storage.googleapis.com/uploads-live2ai-dev/assets/sdk/l1-branching/live2ai-embed-sdk-10.js"]')) {
        // Script already exists, initialize if SDK is available
        if (window.Live2 && typeof window.Live2.init === 'function') {
          setTimeout(() => window.Live2.init(), 100);
        }
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://storage.googleapis.com/uploads-live2ai-dev/assets/sdk/l1-branching/live2ai-embed-sdk-10.js';
      script.onload = function() {
        if (window.Live2 && typeof window.Live2.init === 'function') {
          setTimeout(() => window.Live2.init(), 100);
        }
      };
      document.head.appendChild(script);
    }
    
    // Load SDKs if social components exist
    const socialStories = document.querySelectorAll('[data-live2-embed]');
    const socialWalls = document.querySelectorAll('[data-live2-social-wall-embed]');
    const branchingComponents = document.querySelectorAll('[data-live2-l1-branching-embed]');
    
    if (socialStories.length > 0) {
      loadSocialStoriesSDK();
    }
    
    if (socialWalls.length > 0) {
      loadSocialWallSDK();
    }
    
    if (branchingComponents.length > 0) {
      loadBranchingSDK();
    }
  }
  
  // Initialize social components when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSocialComponents);
  } else {
    initializeSocialComponents();
  }
</script>`;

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

        console.log(`[GenerateZip] Combined CSS:`, combinedCss);

        // Create a ZIP file manually using JSZip
        import('jszip').then((JSZip) => {
          const zip = new JSZip.default(); // JSZip is exported as default in the module

          // Generate HTML files for each page
          pages.forEach((page, index) => {
            const pageId = page.getId();
            const pageName = page.getName() || `page-${pageId}`;
            console.log(`[GenerateZip] Processing page: ${pageName} (${pageId})`);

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

            // Add carousel script if carousel component exists and script not yet added
            if (html && html.includes('gjs-carousel-component') && !html.includes('Initialize all carousels')) {
              // Make sure there's only one body tag and add script before closing body tag
              const bodyMatches = html.match(/<body[^>]*>/g);
              if (bodyMatches && bodyMatches.length === 1) {
                html = html.replace(/(<\/body>)/, carouselScript + '\n$1');
              }
            }

            // Add social components script if social components exist and script not yet added
            if (html && (html.includes('data-live2-embed') || html.includes('data-live2-social-wall-embed') || html.includes('data-live2-l1-branching-embed')) && !html.includes('initializeSocialComponents')) {
              // Make sure there's only one body tag and add script before closing body tag
              const bodyMatches = html.match(/<body[^>]*>/g);
              if (bodyMatches && bodyMatches.length === 1) {
                // Add carousel script if not already added
                if (!html.includes('Initialize all carousels')) {
                  html = html.replace(/(<\/body>)/, carouselScript + '\n' + socialComponentsScript + '\n$1');
                } else {
                  html = html.replace(/(<\/body>)/, socialComponentsScript + '\n$1');
                }
              }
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
            console.log(`[GenerateZip] Added file: ${fileName}`);
          });

          // Add the CSS file to the ZIP
          zip.file('style.css', combinedCss || '');
          console.log(`[GenerateZip] Added style.css`);

          // Generate the ZIP blob
          zip.generateAsync({ type: 'blob' }).then((blob) => {
            console.log(`[GenerateZip] Generated ZIP blob, size: ${blob.size} bytes`);
            resolve(blob);
          }).catch((error) => {
            console.error(`[GenerateZip] Error generating ZIP:`, error);
            reject(error);
          });
        }).catch((error) => {
          console.error(`[GenerateZip] Error importing JSZip:`, error);
          reject(error);
        });
      } catch (error) {
        console.error(`[GenerateZip] Unexpected error:`, error);
        reject(error);
      }
    });
  };

  // Function to handle publish
  const handlePublish = async (subdomain: string) => {
    console.log(`[Publish] Starting publish process for subdomain: ${subdomain}`);
    setIsPublishing(true);

    try {
      // First, save the current state as a version in MongoDB
      console.log(`[Publish] Saving current state as version in MongoDB`);
      try {
        const storage = editor.Storage.getCurrentStorage();
        if (storage && typeof (storage as any).storeVersion === 'function') {
          // Get current project data
          const projectData = editor.getProjectData();
          await (storage as any).storeVersion(subdomain, projectData);
          console.log(`[Publish] Successfully saved version in MongoDB`);
        } else {
          console.warn(`[Publish] MongoDB storage not available for versioning`);
        }
      } catch (versionError) {
        console.error(`[Publish] Error saving version to MongoDB:`, versionError);
        // Continue with publish even if version saving fails
      }

      // Generate ZIP using GrapesJS export functionality
      console.log(`[Publish] Generating ZIP file`);
      const zipBlob = await generateZip();
      console.log(`[Publish] ZIP file generated, size: ${zipBlob.size} bytes`);

      // Validate that we have a valid ZIP blob
      if (!zipBlob || zipBlob.size === 0) {
        throw new Error('Generated ZIP file is empty or invalid');
      }

      // Create FormData to send the ZIP file
      console.log(`[Publish] Creating FormData`);
      const formData = new FormData();
      formData.append('zip', zipBlob, `${subdomain}.zip`);

      // Send to backend service
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002';
      console.log(`[Publish] Sending to backend: ${backendUrl}/publish/${subdomain}`);

      const response = await fetch(`${backendUrl}/publish/${subdomain}`, {
        method: 'POST',
        body: formData
      });

      console.log(`[Publish] Backend response status: ${response.status}`);

      if (response.ok) {
        const result = await response.json();
        console.log(`[Publish] Success result:`, result);
        
        // Build success message
        let successMessage = `Successfully published!\n\nURL: ${result.url}\n`;
        if (result.customDomainUrl) {
          successMessage += `Custom Domain: ${result.customDomainUrl}\n\n`;
        }
        if (result.instructions?.note) {
          successMessage += `${result.instructions.note}\n\n`;
        }
        if (result.instructions?.loadBalancerBenefits) {
          successMessage += 'Load Balancer Benefits:\n' + result.instructions.loadBalancerBenefits.join('\n') + '\n\n';
        }
        if (result.instructions?.setupInstructions) {
          successMessage += `${result.instructions.setupInstructions}`;
        }
        
        alert(successMessage);
        setIsPublishModalOpen(false);
        setIsPublishing(false);
      } else {
        const errorText = await response.text();
        console.error('[Publish] Backend error response:', errorText);
        throw new Error(`Backend returned error status ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('[Publish] Error:', error);
      alert(`Failed to publish site: ${(error as Error).message || 'Unknown error'}`);
      setIsPublishing(false);
    }
  };

  return (
    <div className={cx('flex gap-3', className)}>
      {cmdButtons.map(({ id, iconPath, disabled, options = {} }) => (
        <button
          key={id}
          onClick={() => {
            // Special handling for publish command
            if (id === 'publish-site') {
              setIsPublishModalOpen(true);
              return;
            }
            
            // Special handling for gallery command
            if (id === 'open-gallery') {
              openGallery();
              return;
            }

            // Run the command
            Commands.run(id, options);
          }}
          disabled={!!disabled?.()}
          className={cx(
            BTN_CLS,
            'flex items-center justify-center',
            disabled?.() ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-75'
          )}
          title={id}
        >
          <Icon path={iconPath} size={ICON_SIZES.toolbar} />
        </button>
      ))}

      <PublishModal
        open={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onPublish={handlePublish}
        isPublishing={isPublishing}
      />
      
      {/* Add the GalleryModal component */}
      <GalleryModal
        isOpen={isGalleryOpen}
        onClose={closeGallery}
        selectable={true}
        onSelect={(item) => {
          // Handle item selection - for now just close the modal
          console.log('Selected item:', item);
          closeGallery();
        }}
      />
    </div>
  );
}