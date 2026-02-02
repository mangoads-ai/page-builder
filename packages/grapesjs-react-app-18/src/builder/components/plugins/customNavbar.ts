import type { Plugin } from 'grapesjs';
import styles from './customNavbar.css?inline';

// Custom Navbar plugin
const customNavbarPlugin: Plugin = (editor) => {
  editor.DomComponents.addType('custom-navbar', {
    model: {
      defaults: {
        tagName: 'div',
        attributes: { class: 'gjs-custom-navbar-component' },
        components: [
          {
            type: 'text',
            content: `<div class="gjs-custom-navbar-component">
  <nav class="gjs-custom-navbar" style="background-color: #000000;">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <!-- Brand Name on the left -->
        <div class="flex-shrink-0 flex items-center">
          <span class="font-bold text-xl" style="color: #ffffff;">BrandName</span>
        </div>
        
        <!-- Navigation dropdowns in the center -->
        <div class="hidden md:flex items-center space-x-6">
          <div class="relative group">
            <button class="px-3 py-2 rounded-md text-sm font-medium flex items-center" style="color: #d1d5db;">
              Sell
              <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            <div class="absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50" style="background-color: #374151;">
              <a href="#" class="block px-4 py-2 text-sm" style="color: #d1d5db;">Sell a Car</a>
              <a href="#" class="block px-4 py-2 text-sm" style="color: #d1d5db;">Sell a Bike</a>
              <a href="#" class="block px-4 py-2 text-sm" style="color: #d1d5db;">Sell Equipment</a>
            </div>
          </div>
          
          <div class="relative group">
            <button class="px-3 py-2 rounded-md text-sm font-medium flex items-center" style="color: #d1d5db;">
              Search
              <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            <div class="absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50" style="background-color: #374151;">
              <a href="#" class="block px-4 py-2 text-sm" style="color: #d1d5db;">Search Cars</a>
              <a href="#" class="block px-4 py-2 text-sm" style="color: #d1d5db;">Search Bikes</a>
              <a href="#" class="block px-4 py-2 text-sm" style="color: #d1d5db;">Advanced Search</a>
            </div>
          </div>
          
          <div class="relative group">
            <button class="px-3 py-2 rounded-md text-sm font-medium flex items-center" style="color: #d1d5db;">
              Inform
              <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            <div class="absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50" style="background-color: #374151;">
              <a href="#" class="block px-4 py-2 text-sm" style="color: #d1d5db;">Car Reviews</a>
              <a href="#" class="block px-4 py-2 text-sm" style="color: #d1d5db;">Buying Guide</a>
              <a href="#" class="block px-4 py-2 text-sm" style="color: #d1d5db;">Selling Tips</a>
            </div>
          </div>
        </div>
        
        <!-- Login button on the right -->
        <div class="flex items-center">
          <button class="px-4 py-2 rounded-md text-sm font-medium transition-colors" style="background-color: #2563eb; color: #ffffff;">
            Login
          </button>
        </div>
      </div>
    </div>
  </nav>
</div>`
          }
        ],
        traits: [
          {
            type: 'text',
            name: 'brandName',
            label: 'Brand Name',
            placeholder: 'Enter brand name',
            changeProp: true,
          }
        ]
      }
    },
    view: {
      onRender() {
        // No JavaScript initialization needed
        // All functionality is handled by CSS
      }
    }
  });

  editor.Blocks.add('custom-navbar', {
    label: 'Custom Navbar',
    category: 'Layout',
    content: {
      type: 'custom-navbar'
    },
    media: '<svg viewBox="0 0 24 24"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>'
  });

  // Use a more reliable method to inject CSS into the canvas
  editor.on('load', () => {
    editor.addStyle(styles);
  });
};

export default customNavbarPlugin;