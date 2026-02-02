import type { Plugin } from 'grapesjs';
import styles from './dynamicBannerCarousel.css?inline';
import { addEditorStylesOnce, removeStyleInstance } from '../../../utils/cssUtils';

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

    // Track when components are added
    editor.on('component:add', (component: any) => {
        if (component && component.is('dynamic-banner-carousel')) {
            // Inject CSS only once when the first instance is added
            addEditorStylesOnce(editor, styles, 'dynamic-banner-carousel-plugin');
        }
    });

    // Track when components are removed
    editor.on('component:remove', (component: any) => {
        if (component && component.is('dynamic-banner-carousel')) {
            // Track instance removal
            const isLastInstance = removeStyleInstance('dynamic-banner-carousel-plugin');
            // Note: We don't remove CSS here because GrapesJS doesn't provide a clean way to remove styles
            // The CSS utility already prevents duplicate injections, so this is sufficient
            if (isLastInstance) {
                console.log('Last dynamic banner carousel component removed');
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
                    type: 'text',
                    name: `image${nextSlideNum}`,
                    label: `Slide ${nextSlideNum} Image URL`,
                    placeholder: `Enter image URL for slide ${nextSlideNum}`,
                    changeProp: true,
                } as any);

                // Trigger update to re-render the component
                selected.trigger('change:traits');
            }
        }
    });

    editor.DomComponents.addType('dynamic-banner-carousel', {
        model: {
            defaults: {
                tagName: 'div',
                attributes: { class: 'gjs-dynamic-banner-carousel-component' },
                components: [
                    {
                        type: 'text',
                        content: `<div class="gjs-dynamic-banner-carousel">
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
                        type: 'text',
                        name: 'image1',
                        label: 'Slide 1 Image URL',
                        placeholder: 'Enter image URL for slide 1',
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
            init() {
                // Listen for trait changes and update the component in real-time
                this.listenTo(this.model, 'change:title1 change:subtitle1 change:ctaText1 change:ctaLink1 change:ctaPage1 change:image1', this.updateContent);
                this.listenTo(this.model, 'change:autoplay change:interval change:traits', this.updateContent);

                // Listen for changes to all traits dynamically
                this.listenTo(this.model, 'change', this.updateContent);
            },
            onRender() {
                // Initialize carousel when component is rendered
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

                    // Determine the href - prioritize page link over external link
                    const href = ctaPage ? ctaPage : ctaLink;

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
                const el = this.el;
                const slides = Array.from(el.querySelectorAll('.gjs-dynamic-banner-carousel-slide')) as HTMLElement[];
                const indicators = Array.from(el.querySelectorAll('.gjs-dynamic-banner-carousel-indicator')) as HTMLElement[];
                const prevBtn = el.querySelector('.gjs-dynamic-banner-carousel-prev') as HTMLElement | null;
                const nextBtn = el.querySelector('.gjs-dynamic-banner-carousel-next') as HTMLElement | null;

                if (!slides.length || !indicators.length) return;

                // Clear any existing interval
                if (this.intervalId) {
                    clearInterval(this.intervalId);
                    this.intervalId = null;
                }

                let currentIndex = 0;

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

                    currentIndex = index;
                };

                this.nextSlide = () => {
                    const nextIndex = (currentIndex + 1) % slides.length;
                    this.showSlide(nextIndex);
                };

                this.prevSlide = () => {
                    const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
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
};

export default dynamicBannerCarouselPlugin;