import type { Plugin } from 'grapesjs';
import styles from './carousel.css?inline';
import { addEditorStylesOnce } from '../../../utils/cssUtils';

// Custom Carousel plugin
const carouselPlugin: Plugin = (editor) => {
    editor.DomComponents.addType('carousel', {
        model: {
            defaults: {
                tagName: 'div',
                attributes: { class: 'gjs-carousel-component' },
                components: [
                    {
                        type: 'text',
                        content: `<div class="gjs-carousel-component">
  <div class="gjs-carousel-container">
    <!-- Slides container -->
    <div class="gjs-carousel-slides">
      <!-- Slide 1 -->
      <div class="gjs-carousel-slide gjs-carousel-slide-0 active">
        <img src="https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80" alt="Slide 1" class="gjs-carousel-img">
        <div class="gjs-carousel-content">
          <h2 class="gjs-carousel-title">Slide 1 Title</h2>
          <p class="gjs-carousel-description">Slide 1 description text goes here.</p>
        </div>
      </div>
      <!-- Slide 2 -->
      <div class="gjs-carousel-slide gjs-carousel-slide-1">
        <img src="https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80" alt="Slide 2" class="gjs-carousel-img">
        <div class="gjs-carousel-content">
          <h2 class="gjs-carousel-title">Slide 2 Title</h2>
          <p class="gjs-carousel-description">Slide 2 description text goes here.</p>
        </div>
      </div>
    </div>
    
    <!-- Controls -->
    <div class="gjs-carousel-controls">
      <button class="gjs-carousel-prev">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
        </svg>
      </button>
      <button class="gjs-carousel-next">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
        </svg>
      </button>
    </div>
    
    <!-- Indicators -->
    <div class="gjs-carousel-indicators">
      <button class="gjs-carousel-indicator gjs-carousel-indicator-0 active"></button>
      <button class="gjs-carousel-indicator gjs-carousel-indicator-1"></button>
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
                        name: 'description1',
                        label: 'Slide 1 Description',
                        placeholder: 'Enter description for slide 1',
                        changeProp: true
                    } as any,
                    {
                        type: 'text',
                        name: 'image1',
                        label: 'Slide 1 Image URL',
                        placeholder: 'Enter image URL for slide 1',
                        changeProp: true
                    } as any,
                    {
                        type: 'text',
                        name: 'title2',
                        label: 'Slide 2 Title',
                        placeholder: 'Enter title for slide 2',
                        changeProp: true
                    } as any,
                    {
                        type: 'text',
                        name: 'description2',
                        label: 'Slide 2 Description',
                        placeholder: 'Enter description for slide 2',
                        changeProp: true
                    } as any,
                    {
                        type: 'text',
                        name: 'image2',
                        label: 'Slide 2 Image URL',
                        placeholder: 'Enter image URL for slide 2',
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
                console.log('Carousel initialized');
                this.listenTo(this.model, 'change:title1 change:description1 change:image1 change:title2 change:description2 change:image2', this.updateContent);
                this.listenTo(this.model, 'change:autoplay change:interval change:traits', this.updateContent);

                // Listen for changes to all traits dynamically
                this.listenTo(this.model, 'change', this.updateContent);
            },
            onRender() {
                // Initialize carousel when component is rendered
                console.log('Carousel rendered');
                this.initCarousel();
            },
            updateContent() {
                // Re-render the entire component with updated values
                const model = this.model;
                const title1 = model.get('title1') || 'Slide 1 Title';
                const description1 = model.get('description1') || 'Slide 1 description text goes here.';
                const image1 = model.get('image1') || 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80';
                const title2 = model.get('title2') || 'Slide 2 Title';
                const description2 = model.get('description2') || 'Slide 2 description text goes here.';
                const image2 = model.get('image2') || 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80';

                // Generate the complete HTML with updated values
                const content = `
  <div class="gjs-carousel-container">
    <!-- Slides container -->
    <div class="gjs-carousel-slides">
      <!-- Slide 1 -->
      <div class="gjs-carousel-slide gjs-carousel-slide-0 active">
        <img src="${image1}" alt="${title1}" class="gjs-carousel-img">
        <div class="gjs-carousel-content">
          <h2 class="gjs-carousel-title">${title1}</h2>
          <p class="gjs-carousel-description">${description1}</p>
        </div>
      </div>
      <!-- Slide 2 -->
      <div class="gjs-carousel-slide gjs-carousel-slide-1">
        <img src="${image2}" alt="${title2}" class="gjs-carousel-img">
        <div class="gjs-carousel-content">
          <h2 class="gjs-carousel-title">${title2}</h2>
          <p class="gjs-carousel-description">${description2}</p>
        </div>
      </div>
    </div>
    
    <!-- Controls -->
    <div class="gjs-carousel-controls">
      <button class="gjs-carousel-prev">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
        </svg>
      </button>
      <button class="gjs-carousel-next">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
        </svg>
      </button>
    </div>
    
    <!-- Indicators -->
    <div class="gjs-carousel-indicators">
      <button class="gjs-carousel-indicator gjs-carousel-indicator-0 active"></button>
      <button class="gjs-carousel-indicator gjs-carousel-indicator-1"></button>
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
                console.log('Initializing Carousel');
                const el = this.el;
                const slides = Array.from(el.querySelectorAll('.gjs-carousel-slide')) as HTMLElement[];
                const indicators = Array.from(el.querySelectorAll('.gjs-carousel-indicator')) as HTMLElement[];
                const prevBtn = el.querySelector('.gjs-carousel-prev') as HTMLElement | null;
                const nextBtn = el.querySelector('.gjs-carousel-next') as HTMLElement | null;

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

    editor.Blocks.add('carousel', {
        label: 'Carousel',
        category: 'Components',
        content: {
            type: 'carousel'
        },
        media: '<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'
    });

    // Use the utility function to inject CSS only once
    editor.on('load', () => {
        addEditorStylesOnce(editor, styles, 'carousel-plugin');
    });
};

export default carouselPlugin;