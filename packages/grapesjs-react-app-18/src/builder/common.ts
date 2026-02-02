import type grapesjs from 'grapesjs';
import type { Plugin, EditorConfig } from 'grapesjs';
import { mongodbStoragePlugin } from './components/MongoDBStoragePlugin.tsx';
import bannerPlugin from './components/plugins/bannerPlugin/banner.ts';
import certifiedUserCarsPlugin from './components/plugins/certifiedUserCarPlugin/certifiedUserCars.ts';
import carModelGridPlugin from './components/plugins/carModelGridPlugin/carModelGrid.ts';
import branchingPlugin from './components/plugins/branching.ts';
import socialStoriesPlugin from './components/plugins/socialStories.ts';
import socialWallPlugin from './components/plugins/socialWall.ts';
import carouselPlugin from './components/plugins/carouselPlugin/carousel.ts';
import exportPlugin from 'grapesjs-plugin-export';
import { createTheme } from '@mui/material/styles';
import { EditorProps } from '@grapesjs/react';
// import dynamicBannerCarouselPlugin from './components/plugins/dynamicBannerPlugin/dynamicBannerCarousel.ts';
import navbarPlugin from './components/plugins/navbar.ts';
import customNavbarPlugin from './components/plugins/customNavbar.ts';
// import customLinkPlugin from './components/plugins/customLink.ts';
import { addEditorStylesOnce } from './utils/cssUtils';

declare global {
  interface Window {
    grapesjs: typeof grapesjs;
    firebase: any;
    Live2: any;
  }
}

// Firebase v8 imports (required by grapesjs-firestore)
// We're loading Firebase via CDN, so we don't need to import it here

declare global {
  interface Window {
    grapesjs: typeof grapesjs;
    firebase: any; // Firebase will be available globally via CDN
  }
}

export const MAIN_BG_COLOR = 'bg-slate-900';

export const MAIN_TXT_COLOR = 'text-white';

export const BTN_CLS = 'border rounded px-2 py-1'; // Removed w-full to prevent buttons from taking full width

export const MAIN_BORDER_COLOR = 'border-slate-500';

export const ROUND_BORDER_COLOR = `rounded border ${MAIN_BORDER_COLOR}`;

// Icon size configuration
export const ICON_SIZES = {
  toolbar: 0.8,
  sidebar: 0.8,
  accordion: 0.2,
  layer: 0.7,
  property: 0.7
};

export function cx(...inputs: any[]): string {
  const inp = Array.isArray(inputs[0]) ? inputs[0] : [...inputs];
  return inp.filter(Boolean).join(' ');
}

export const getDateString = (date?: Date) => {
  return date?.toISOString().replace(/Z|T/gi, ' ');
};

// Custom Carousel plugi

const dynamicBannerCarouselPlugin: Plugin = (editor) => {
  // Helper function to get page options
  const getPageOptions = () => {
    const pages = editor.Pages.getAll();
    const options = [{ id: '', name: 'None' }];

    // Add options dynamically based on available pages
    pages.forEach((page: any, index: number) => {
      options.push({
        id: index === 0 ? 'index.html' : `page-${page.getId()}.html`,
        name: page.getName() || page.getId()
      });
    });

    // If there are pages available, update the first option to be more descriptive
    if (options.length > 1) {
      options[0].name = 'Select a page';
    }

    return options;
  };

  // Listen for page changes to update traits
  editor.on('page', () => {
    // Update page options for all dynamic banner carousel components
    const components = editor.DomComponents.getWrapper()?.find('dynamic-banner-carousel');
    if (components) {
      components.forEach((component: any) => {
        // Update all ctaPage traits with new page options
        const traits = component.get('traits');
        if (traits) {
          traits.forEach((trait: any) => {
            if (trait.get('name').startsWith('ctaPage')) {
              // Get current value before updating options
              const currentValue = trait.getValue();
              trait.set('options', getPageOptions());
              // Ensure the current value is still valid
              const newOptions = getPageOptions();
              const isValidValue = newOptions.some((option: any) => option.id === currentValue);
              if (!isValidValue && currentValue) {
                // Reset to empty if current value is no longer valid
                trait.setValue('');
              }
            }
          });
        }
      });
    }
  });

  // ALSO listen for page add/remove events to update traits
  editor.on('page:add', () => {
    // Update page options for all dynamic banner carousel components
    const components = editor.DomComponents.getWrapper()?.find('dynamic-banner-carousel');
    if (components) {
      components.forEach((component: any) => {
        // Update all ctaPage traits with new page options
        const traits = component.get('traits');
        if (traits) {
          traits.forEach((trait: any) => {
            if (trait.get('name').startsWith('ctaPage')) {
              trait.set('options', getPageOptions());
            }
          });
        }
      });
    }
  });

  editor.on('page:remove', () => {
    // Update page options for all dynamic banner carousel components
    const components = editor.DomComponents.getWrapper()?.find('dynamic-banner-carousel');
    if (components) {
      components.forEach((component: any) => {
        // Update all ctaPage traits with new page options
        const traits = component.get('traits');
        if (traits) {
          traits.forEach((trait: any) => {
            if (trait.get('name').startsWith('ctaPage')) {
              trait.set('options', getPageOptions());
            }
          });
        }
      });
    }
  });

  // ALSO listen for component selection to ensure page options are up to date
  editor.on('component:selected', (component: any) => {
    if (component && component.is('dynamic-banner-carousel')) {
      // Update all ctaPage traits with new page options
      const traits = component.get('traits');
      if (traits) {
        traits.forEach((trait: any) => {
          if (trait.get('name').startsWith('ctaPage')) {
            trait.set('options', getPageOptions());
          }
        });
      }
    }
  });

  // Add command for adding slides
  editor.Commands.add('add-slide', {
    run(editor, sender, opts = {}) {
      const selected = editor.getSelected();
      if (selected && selected.is('dynamic-banner-carousel')) {
        // Get current number of slides
        const traits = selected.get('traits');
        const slideTraits = traits ? traits.filter((trait: any) =>
          trait.get('name').startsWith('title') ||
          trait.get('name').startsWith('subtitle') ||
          trait.get('name').startsWith('ctaText') ||
          trait.get('name').startsWith('ctaLink') ||
          trait.get('name').startsWith('ctaPage') || // Add page link trait
          trait.get('name').startsWith('image')
        ) : [];

        // Calculate next slide number
        const slideCount = slideTraits.length / 6; // 6 traits per slide now (added ctaPage)
        const nextSlideNum = slideCount + 1;

        // Add new traits for the slide
        selected.addTrait({
          type: 'text',
          name: `title${nextSlideNum}`,
          label: `Slide ${nextSlideNum} Title`,
          placeholder: `Enter title for slide ${nextSlideNum}`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `subtitle${nextSlideNum}`,
          label: `Slide ${nextSlideNum} Subtitle`,
          placeholder: `Enter subtitle for slide ${nextSlideNum}`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `ctaText${nextSlideNum}`,
          label: `Slide ${nextSlideNum} CTA Text`,
          placeholder: `Enter CTA text for slide ${nextSlideNum}`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `ctaLink${nextSlideNum}`,
          label: `Slide ${nextSlideNum} CTA External Link`,
          placeholder: `Enter external CTA link for slide ${nextSlideNum}`,
          changeProp: true,
        } as any);

        // Add page link trait
        selected.addTrait({
          type: 'select',
          name: `ctaPage${nextSlideNum}`,
          label: `Slide ${nextSlideNum} CTA Page Link`,
          placeholder: 'Select a page',
          options: getPageOptions(),
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'button',
          name: `image${nextSlideNum}`,
          label: `Slide ${nextSlideNum} Image`,
          text: 'Select from Gallery',
          command: `open-gallery-modal-${nextSlideNum}`,
          changeProp: true,
        } as any);

        // Trigger update to re-render the component
        selected.trigger('change:traits');
      }
    }
  });

  // Add commands for opening gallery modals for each slide
  for (let i = 1; i <= 10; i++) { // Support up to 10 slides
    editor.Commands.add(`open-gallery-modal-${i}`, {
      run(editor) {
        const selected = editor.getSelected();
        if (selected && selected.is('dynamic-banner-carousel')) {
          // We'll handle the gallery modal differently since we can't directly import React components here
          // Instead, we'll trigger a custom event that can be handled by the React app
          const event = new CustomEvent('openGalleryModal', {
            detail: {
              slideNumber: i,
              onSelect: (imageUrl: string) => {
                selected.set(`image${i}`, imageUrl);
                selected.trigger(`change:image${i}`);
              }
            }
          });
          window.dispatchEvent(event);
        }
      }
    });
  }

  editor.DomComponents.addType('dynamic-banner-carousel', {
    model: {
      defaults: {
        tagName: 'div',
        attributes: { class: 'gjs-dynamic-banner-carousel-component' },
        components: [
          {
            type: 'text',
            content: `<div class="gjs-dynamic-banner-carousel-component">
  <div class="gjs-dynamic-banner-carousel-container">
    <!-- Slides container -->
    <div class="gjs-dynamic-banner-carousel-slides">
      <!-- Slide 1 -->
      <div class="gjs-dynamic-banner-carousel-slide gjs-dynamic-banner-carousel-slide-0 active" style="background-image: url('https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80');">
        <div class="gjs-dynamic-banner-content">
          <h1 class="gjs-dynamic-banner-title text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
            Summer Sale Up To 70% Off
          </h1>
          <p class="gjs-dynamic-banner-subtitle text-lg text-white mb-8 max-w-2xl">
            Limited time offer on selected items. Don't miss out on these amazing deals.
          </p>
          <a href="#" class="gjs-dynamic-banner-cta px-8 py-3 text-white font-medium rounded-lg transition-all duration-300 shadow-lg inline-block">
            Shop Now
          </a>
        </div>
      </div>
    </div>
    
    <!-- Controls -->
    <div class="gjs-dynamic-banner-carousel-controls">
      <button class="gjs-dynamic-banner-carousel-prev">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
        </svg>
      </button>
      <button class="gjs-dynamic-banner-carousel-next">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
        </svg>
      </button>
    </div>
    
    <!-- Indicators -->
    <div class="gjs-dynamic-banner-carousel-indicators">
      <button class="gjs-dynamic-banner-carousel-indicator gjs-dynamic-banner-carousel-indicator-0 active"></button>
    </div>
  </div>
</div>`
          }
        ],
        traits: [
          {
            type: 'text',
            name: 'title1',
            label: 'Slide 1 Title',
            placeholder: 'Enter title for slide 1',
            changeProp: true
          } as any,
          {
            type: 'text',
            name: 'subtitle1',
            label: 'Slide 1 Subtitle',
            placeholder: 'Enter subtitle for slide 1',
            changeProp: true
          } as any,
          {
            type: 'text',
            name: 'ctaText1',
            label: 'Slide 1 CTA Text',
            placeholder: 'Enter CTA text for slide 1',
            changeProp: true
          } as any,
          {
            type: 'text',
            name: 'ctaLink1',
            label: 'Slide 1 CTA External Link',
            placeholder: 'Enter external CTA link for slide 1',
            changeProp: true
          } as any,
          {
            type: 'select',
            name: 'ctaPage1',
            label: 'Slide 1 CTA Page Link',
            placeholder: 'Select a page',
            options: getPageOptions(),
            changeProp: true
          } as any,
          {
            type: 'button',
            name: 'image1',
            label: 'Slide 1 Image',
            text: 'Select from Gallery',
            command: 'open-gallery-modal-1',
            changeProp: true
          } as any,
          {
            type: 'button',
            name: 'addSlide',
            label: 'Add Slide',
            command: 'add-slide',
            changeProp: true
          } as any,
          {
            type: 'number',
            name: 'interval',
            label: 'Autoplay Interval (ms)',
            placeholder: '5000',
            changeProp: true
          } as any,
          {
            type: 'checkbox',
            name: 'autoplay',
            label: 'Autoplay',
            changeProp: true
          } as any
        ]
      }
    },
    view: {
      intervalId: null,
      currentIndex: 0,

      init() {
        // Listen for trait changes and update the component in real-time
        console.log('Dynamic Banner Carousel initialized');
        this.listenTo(this.model, 'change:title1 change:subtitle1 change:ctaText1 change:ctaLink1 change:ctaPage1 change:image1', this.updateContent);
        this.listenTo(this.model, 'change:autoplay change:interval change:traits', this.updateContent);

        // Listen for changes to all traits dynamically
        this.listenTo(this.model, 'change', this.updateContent);
      },
      onRender() {
        // Initialize carousel when component is rendered
        console.log('Dynamic Banner Carousel rendered');
        this.initCarousel();
      },
      updateContent() {
        // Re-render the entire component with updated values
        const model = this.model;

        // Count the number of slides by checking traits
        let slideCount = 1;
        const traits = model.get('traits');
        if (traits) {
          const slideTraits = traits.filter((trait: any) =>
            trait.get('name').startsWith('title')
          );
          slideCount = slideTraits.length;
        }

        // Generate slides dynamically
        let slidesHtml = '';
        for (let i = 0; i < slideCount; i++) {
          const slideNum = i + 1;
          const title = model.get(`title${slideNum}`) || `Slide ${slideNum} Title`;
          const subtitle = model.get(`subtitle${slideNum}`) || `Slide ${slideNum} Subtitle`;
          const ctaText = model.get(`ctaText${slideNum}`) || `CTA Text ${slideNum}`;
          const ctaLink = model.get(`ctaLink${slideNum}`) || '#';
          const ctaPage = model.get(`ctaPage${slideNum}`) || '';
          const image = model.get(`image${slideNum}`) || 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80';
          const activeClass = i === 0 ? ' active' : '';

          // Debug logging
          console.log(`Slide ${slideNum} CTA values:`, { ctaText, ctaLink, ctaPage });

          // Determine the href - prioritize page link over external link
          const href = ctaPage ? ctaPage : ctaLink;
          console.log(`Slide ${slideNum} href:`, href);

          slidesHtml += `
      <!-- Slide ${slideNum} -->
      <div class="gjs-dynamic-banner-carousel-slide gjs-dynamic-banner-carousel-slide-${i}${activeClass}" style="background-image: url('${image}');">
        <div class="gjs-dynamic-banner-content">
          <h1 class="gjs-dynamic-banner-title text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
            ${title}
          </h1>
          <p class="gjs-dynamic-banner-subtitle text-lg text-white mb-8 max-w-2xl">
            ${subtitle}
          </p>
          <a href="${href}" class="gjs-dynamic-banner-cta px-8 py-3 text-white font-medium rounded-lg transition-all duration-300 shadow-lg inline-block" style="cursor: pointer;" onclick="if (window.editor) { event.preventDefault(); console.log('CTA clicked, would navigate to: ${href}'); /* Add editor-specific navigation handling here if needed */ } else { /* Allow normal navigation in exported version */ }">
            ${ctaText}
          </a>
        </div>
      </div>`;
        }

        // Generate indicators dynamically
        let indicatorsHtml = '';
        for (let i = 0; i < slideCount; i++) {
          const activeClass = i === 0 ? ' active' : '';
          indicatorsHtml += `<button class="gjs-dynamic-banner-carousel-indicator gjs-dynamic-banner-carousel-indicator-${i}${activeClass}"></button>`;
        }

        // Generate the complete HTML with updated values
        const content = `
  <div class="gjs-dynamic-banner-carousel-container">
    <!-- Slides container -->
    <div class="gjs-dynamic-banner-carousel-slides">
      ${slidesHtml}
    </div>
    
    <!-- Controls -->
    <div class="gjs-dynamic-banner-carousel-controls">
      <button class="gjs-dynamic-banner-carousel-prev">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
        </svg>
      </button>
      <button class="gjs-dynamic-banner-carousel-next">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
        </svg>
      </button>
    </div>
    
    <!-- Indicators -->
    <div class="gjs-dynamic-banner-carousel-indicators">
      ${indicatorsHtml}
    </div>
  </div>`;

        // Update the component's content
        this.el.innerHTML = content;

        // Re-initialize the carousel functionality
        this.initCarousel();
      },
      updateAutoplay() {
        // Update autoplay settings
        if (this.intervalId) {
          clearInterval(this.intervalId);
          this.intervalId = null;
        }
        this.startAutoplay();
      },
      initCarousel() {
        // Initialize carousel functionality
        console.log('Initializing Dynamic Banner Carousel');
        const el = this.el;
        const slides = Array.from(el.querySelectorAll('.gjs-dynamic-banner-carousel-slide')) as HTMLElement[];
        const indicators = Array.from(el.querySelectorAll('.gjs-dynamic-banner-carousel-indicator')) as HTMLElement[];
        const prevBtn = el.querySelector('.gjs-dynamic-banner-carousel-prev') as HTMLElement | null;
        const nextBtn = el.querySelector('.gjs-dynamic-banner-carousel-next') as HTMLElement | null;

        console.log('Found slides:', slides.length, 'indicators:', indicators.length);
        if (!slides.length || !indicators.length) {
          console.log('No slides or indicators found, returning');
          return;
        }

        // Clear any existing interval
        if (this.intervalId) {
          clearInterval(this.intervalId);
          this.intervalId = null;
        }

        this.currentIndex = 0;

        // Navigation functions
        this.showSlide = (index: number) => {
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

          this.currentIndex = index;
        };

        this.nextSlide = () => {
          const nextIndex = (this.currentIndex + 1) % slides.length;
          this.showSlide(nextIndex);
        };

        this.prevSlide = () => {
          const prevIndex = (this.currentIndex - 1 + slides.length) % slides.length;
          this.showSlide(prevIndex);
        };

        this.gotoSlide = (index: number) => {
          this.showSlide(index);
          // Reset autoplay timer
          if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.startAutoplay();
          }
        };

        this.startAutoplay = () => {
          // Clear any existing interval
          if (this.intervalId !== null) {
            clearInterval(this.intervalId);
          }

          const autoplay = this.model.get('autoplay');
          const interval = this.model.get('interval') || 5000;

          if (autoplay) {
            this.intervalId = window.setInterval(this.nextSlide, interval) as any;
          }
        };

        // Add event listeners
        if (prevBtn) {
          prevBtn.onclick = this.prevSlide;
        }
        if (nextBtn) {
          nextBtn.onclick = this.nextSlide;
        }

        indicators.forEach((indicator, i) => {
          indicator.onclick = () => this.gotoSlide(i);
        });

        // Initialize carousel
        this.showSlide(0);

        // Start autoplay if enabled
        this.startAutoplay();
      }
    }
  });

  editor.Blocks.add('dynamic-banner-carousel', {
    label: 'Dynamic Banner Carousel',
    category: 'Components',
    content: {
      type: 'dynamic-banner-carousel'
    },
    media: '<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'
  });

  // Inject comprehensive CSS for the dynamic banner carousel component
  const css = `
    .gjs-dynamic-banner-carousel-component {
      position: relative;
      width: 100%;
      height: 500px !important;
      overflow: hidden;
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
      background-size: cover;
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
      pointer-events: none; /* Allow clicks to pass through to content */
    }
    
    .gjs-dynamic-banner-title {
      font-size: 2.5rem;
      font-weight: bold;
      margin-bottom: 1rem;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
      pointer-events: auto; /* Enable clicks only on the text elements */
    }
    
    .gjs-dynamic-banner-subtitle {
      font-size: 1.25rem;
      margin-bottom: 1.5rem;
      max-width: 600px;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
      pointer-events: auto; /* Enable clicks only on the text elements */
    }
    
    .gjs-dynamic-banner-cta {
      font-size: 1rem;
      font-weight: bold;
      padding: 0.75rem 1.5rem;
      border-radius: 0.5rem;
      background-color: rgba(128, 128, 128, 0.2);
      color: white;
      text-decoration: none;
      transition: all 0.3s ease;
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      position: relative;
      z-index: 30; /* Ensure CTA buttons are above other elements */
      pointer-events: auto; /* Enable clicks only on the CTA button */
    }
    
    .gjs-dynamic-banner-cta:hover {
      background-color: rgba(128, 128, 128, 0.3);
      transform: translateY(-2px);
    }
      box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
    }
    
    .gjs-dynamic-banner-controls {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem;
      z-index: 20;
    }
    
    .gjs-dynamic-banner-carousel-prev,
    .gjs-dynamic-banner-carousel-next {
      background-color: rgba(0, 0, 0, 0.5) !important;
      color: #ffffff !important;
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
      z-index: 10;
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
      background-color: #ffffff !important;
      transform: scale(1.2);
    }
    
    .gjs-dynamic-banner-carousel-indicator.active {
      background-color: #ffffff !important;
    }
    
    /* Ensure carousel works in the canvas */
    .gjs-frame-wrapper .gjs-dynamic-banner-carousel-component {
    }
    .gjs-dynamic-banner-carousel-indicator:hover,
    .gjs-dynamic-banner-carousel-indicator.active {
      background-color: #ffffff !important;
      transform: scale(1.2);
    }
    
    .gjs-dynamic-banner-carousel-indicator.active {
      background-color: #ffffff !important;
    }
    
    /* Ensure carousel works in the canvas */
    .gjs-frame-wrapper .gjs-dynamic-banner-carousel-component {
      display: block !important;
    }
    
    .gjs-dynamic-banner-carousel-container {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      border-radius: 0.5rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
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
      background-size: cover;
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
      pointer-events: none; /* Allow clicks to pass through to content */
    }
    
    .gjs-dynamic-banner-title {
      font-size: 2.5rem;
      font-weight: bold;
      margin-bottom: 1rem;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
      pointer-events: auto; /* Enable clicks only on the text elements */
    }
    
    .gjs-dynamic-banner-subtitle {
      font-size: 1.25rem;
      margin-bottom: 1.5rem;
      max-width: 600px;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
      pointer-events: auto; /* Enable clicks only on the text elements */
    }
    
    .gjs-dynamic-banner-cta {
      font-size: 1rem;
      font-weight: bold;
      padding: 0.75rem 1.5rem;
      border-radius: 0.5rem;
      background-color: rgba(128, 128, 128, 0.2);
      color: white;
      text-decoration: none;
      transition: all 0.3s ease;
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      position: relative;
      z-index: 30; /* Ensure CTA buttons are above other elements */
      pointer-events: auto; /* Enable clicks only on the CTA button */
    }
    
    .gjs-dynamic-banner-cta:hover {
      background-color: rgba(128, 128, 128, 0.3);
      transform: translateY(-2px);
      box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
    }
    
    .gjs-dynamic-banner-carousel-controls {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem;
      z-index: 20;
      pointer-events: none; /* Allow clicks to pass through to content */
    }
    
    .gjs-dynamic-banner-carousel-prev,
    .gjs-dynamic-banner-carousel-next {
      background-color: rgba(0, 0, 0, 0.5) !important;
      color: #ffffff !important;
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
      z-index: 10;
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
      background-color: #ffffff !important;
      transform: scale(1.2);
    }
    
    .gjs-dynamic-banner-carousel-indicator.active {
      background-color: #ffffff !important;
    }
    
    /* Ensure carousel works in the canvas */
    .gjs-frame-wrapper .gjs-dynamic-banner-carousel-component {
    }
      padding: 1rem;
      z-index: 20;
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
    
    /* Ensure carousel works in the canvas */
    .gjs-frame-wrapper .gjs-dynamic-banner-carousel-component {
    }
    
    @media (max-width: 768px) {
      .gjs-dynamic-banner-title {
        font-size: 2rem;
      }
      
      .gjs-dynamic-banner-subtitle {
        font-size: 1rem;
      }
      
      .gjs-dynamic-banner-content {
        padding: 1rem;
      }
    }
  `;

  // Use a more reliable method to inject CSS into the canvas
  editor.on('load', () => {
    editor.addStyle(css);
  });
};


// Custom SocialWall plugin

// Custom Link Plugin to add page linking functionality to link and button components
const customLinkPlugin: Plugin = (editor) => {
  // Function to recursively find all link and button components within a component
  const findLinkAndButtonComponents = (component: any): any[] => {
    const linkAndButtonComponents: any[] = [];

    // Check if the current component is a link or button
    if (component.get('type') === 'link' || component.get('type') === 'button') {
      linkAndButtonComponents.push(component);
    } else if (component.get('type') === 'text') {
      // Check if this is a text component containing button elements
      const content = component.get('content') || '';
      if (content.includes('data-gjs-type="button"')) {
        // For text components with button elements, we need to handle them differently
        // Let's check child components instead
        const components = component.get('components');
        if (components && components.length) {
          components.forEach((child: any) => {
            if (child.get('type') === 'button') {
              linkAndButtonComponents.push(child);
            }
          });
        }
      }
    }

    // Recursively check all child components
    const components = component.get('components');
    if (components && components.length) {
      components.forEach((child: any) => {
        linkAndButtonComponents.push(...findLinkAndButtonComponents(child));
      });
    }

    return linkAndButtonComponents;
  };

  // Add trait to link and button components when they are selected
  editor.on('component:selected', (component: any) => {
    // Find all link and button components within the selected component
    const linkAndButtonComponents = findLinkAndButtonComponents(component);

    // Add page link trait to each link and button component
    linkAndButtonComponents.forEach((linkOrButtonComponent) => {
      // Check if the trait already exists
      const existingTrait = linkOrButtonComponent.getTrait('page-link');
      if (!existingTrait) {
        // Get all pages to create options
        const allPages = editor.Pages.getAll();

        // Add the page link trait
        linkOrButtonComponent.addTrait({
          type: 'select',
          name: 'page-link',
          label: 'Page Link',
          placeholder: 'Select a page',
          options: [
            { id: '', name: 'None' },
            // Add options dynamically based on available pages
            ...allPages.map((page: any, index: number) => ({
              id: index === 0 ? 'index.html' : `page-${page.getId()}.html`,
              name: page.getName() || page.getId()
            }))
          ],
          changeProp: true,
        });

        // Listen for changes to the page link trait
        linkOrButtonComponent.on('change:page-link', () => {
          const selectedPageFileName = linkOrButtonComponent.get('page-link');
          if (selectedPageFileName) {
            // If this is a button, convert it to a link
            if (linkOrButtonComponent.get('type') === 'button') {
              // Change the tag name to 'a' and set href
              linkOrButtonComponent.set('tagName', 'a');
              linkOrButtonComponent.addAttributes({ href: selectedPageFileName, class: (linkOrButtonComponent.get('attributes')?.class || '') + ' no-underline' });
            } else {
              // Update the href attribute to point to the selected page
              linkOrButtonComponent.addAttributes({ href: selectedPageFileName });
            }
          } else {
            // Remove the href attribute if no page is selected
            const attrs = linkOrButtonComponent.get('attributes') || {};
            delete attrs.href;
            linkOrButtonComponent.set('attributes', attrs);

            // If this was previously converted from a button, change it back
            if (linkOrButtonComponent.get('type') === 'link' && linkOrButtonComponent.get('tagName') === 'a') {
              const classAttr = attrs.class || '';
              if (classAttr.includes('no-underline')) {
                attrs.class = classAttr.replace('no-underline', '').trim();
                linkOrButtonComponent.set('attributes', attrs);
              }
            }
          }
        });
      }
    });
  });
};

export const getPlugins = () => {
  const basePlugins: EditorProps['plugins'] = [
    {
      id: 'gjs-blocks-basic',
      src: 'https://unpkg.com/grapesjs-blocks-basic'
    },
    'grapesjs-plugin-forms',
    'grapesjs-component-countdown',
    carouselPlugin,
    socialWallPlugin,
    dynamicBannerCarouselPlugin,
    socialStoriesPlugin,
    branchingPlugin,
    navbarPlugin,
    bannerPlugin,
    customNavbarPlugin,
    carModelGridPlugin,
    certifiedUserCarsPlugin,
    customLinkPlugin,
    exportPlugin
  ];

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
    'branching',
    'testimonial-section',
    'vehicle-showcase',
    'dynamic-banner-carousel'
  ];

  // Function to filter loaded data to only include supported components
  const filterLoadedData = (data: any): any => {
    if (!data || !data.pages) {
      return data;
    }

    // Deep clone the data to avoid modifying the original
    const filteredData = JSON.parse(JSON.stringify(data));

    // Filter each page's components
    filteredData.pages = filteredData.pages.map((page: any) => {
      if (page.component) {
        // Parse the component if it's a string
        let component = typeof page.component === 'string'
          ? JSON.parse(page.component)
          : page.component;

        // Filter the component tree
        component = filterComponentTree(component);

        // Convert back to string if it was originally a string
        page.component = typeof page.component === 'string'
          ? JSON.stringify(component)
          : component;
      }
      return page;
    });

    // Filter styles to only include those for supported components
    if (filteredData.styles) {
      filteredData.styles = filterStyles(filteredData.styles);
    }

    return filteredData;
  };

  // Function to recursively filter component tree
  const filterComponentTree = (component: any): any => {
    if (!component) return component;

    // Check if this component type is supported
    const isSupported = component.type && SUPPORTED_COMPONENT_TYPES.includes(component.type);

    // For wrapper components, we need to check their children even if the wrapper itself might not be explicitly listed
    const isWrapper = component.type === 'wrapper';

    // Always keep basic components and wrappers
    const shouldKeep = isSupported || isWrapper ||
      ['wrapper', 'text', 'image', 'link'].includes(component.type) ||
      !component.type; // Keep components without types

    if (!shouldKeep) {
      // Replace unsupported component with a placeholder or remove it
      return {
        type: 'text',
        content: `<!-- Removed unsupported component: ${component.type || 'unknown'} -->`,
        components: []
      };
    }

    // Recursively filter children
    if (component.components && Array.isArray(component.components)) {
      component.components = component.components
        .map(filterComponentTree)
        .filter((child: any) => child !== null);
    }

    return component;
  };

  // Function to filter styles
  const filterStyles = (styles: any[]): any[] => {
    if (!Array.isArray(styles)) return styles || [];

    return styles.filter(style => {
      // Keep styles that don't have selectors (global styles)
      if (!style.selectors || !Array.isArray(style.selectors)) return true;

      // Check if any selector belongs to a supported component
      return style.selectors.some((selector: any) => {
        if (!selector || !selector.name) return true;

        // Check if selector name contains a supported component class
        const selectorName = selector.name.toLowerCase();
        return SUPPORTED_COMPONENT_TYPES.some(supportedType =>
          selectorName.includes(supportedType.replace(/-/g, ''))
        ) || !selectorName.includes('gjs-'); // Keep non-component styles
      });
    });
  };

  // Always add MongoDB storage plugin
  basePlugins.push(mongodbStoragePlugin);

  console.log('MongoDB storage plugin added to GrapesJS editor');

  return basePlugins;
};

export const plugins = getPlugins();

export const defaultOptions: EditorConfig = {
  storageManager: {
    type: 'mongodb',
    autosave: true,
    autoload: true,
    stepsBeforeSave: 1
  },
  assetManager: {
    assets: [
      'https://via.placeholder.com/350x250/78c5d6/fff',
      'https://via.placeholder.com/350x250/459ba8/fff',
      'https://via.placeholder.com/350x250/79c267/fff',
      'https://via.placeholder.com/350x250/c5d647/fff',
      'https://via.placeholder.com/350x250/f28c33/fff',
      'https://via.placeholder.com/350x250/e868a2/fff',
      'https://via.placeholder.com/350x250/cc4360/fff',
      'https://via.placeholder.com/350x250/78c5d6/eee',
      'https://via.placeholder.com/350x250/459ba8/eee',
      'https://via.placeholder.com/350x250/79c267/eee',
      'https://via.placeholder.com/350x250/c5d647/eee',
      'https://via.placeholder.com/350x250/f28c33/eee',
      'https://via.placeholder.com/350x250/e868a2/eee',
      'https://via.placeholder.com/350x250/cc4360/eee'
    ]
  },
  undoManager: {
    trackSelection: false
  },
  selectorManager: {
    componentFirst: true
  },
  components: '',
  canvas: {
    styles: [
      'https://unpkg.com/grapesjs/dist/css/grapes.min.css'
    ],
    frameStyle: `
      body { 
        background-color: #101114;
      }
      html, body { 
        margin: 0; 
        padding: 0; 
        overflow: auto;
      }
    `
  },
  style: `
    html, body { 
      height: 100%; 
      margin: 0; 
      padding: 0; 
      overflow: auto; /* Allow scrolling */
      background-color: #101114;
    }
    .gjs-cv-canvas {
      height: 100% !important;
      width: 100% !important;
      min-height: 100vh !important;
      overflow: auto !important; /* Allow scrolling */
    }
    .gjs-frame-wrapper {
      height: 100% !important;
      width: 100% !important;
      min-height: 100vh !important;
      overflow: auto !important; /* Allow scrolling */
    }
    .gjs-frame-wrapper iframe {
      height: 100% !important;
      width: 100% !important;
      min-height: 100vh !important;
    }
  `
};

// Simplify the approach to avoid circular dependencies and Firebase initialization conflicts
export const defaultEditorProps: EditorProps = {
  grapesjs: window.grapesjs,
  // Use CDN version instead of localhost to avoid connection errors
  grapesjsCss: 'https://unpkg.com/grapesjs/dist/css/grapes.min.css',
  plugins: plugins,
  options: defaultOptions
};

export const slowStoragePlugin: Plugin = editor => {
  editor.Storage.add('slow', {
    async load() {
      console.log('Waiting for the Storage');
      await new Promise(res => setTimeout(res, 3000));
      return {
        pages: [{ component: '<h1>Content from the Storage</h1>' }]
      };
    },
    async store() { }
  });
};

export const customTheme = createTheme({
  palette: {
    mode: 'dark'
  }
});
