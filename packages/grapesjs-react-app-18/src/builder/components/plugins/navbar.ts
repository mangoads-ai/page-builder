import type { Plugin } from 'grapesjs';

// Custom Navbar plugin
const navbarPlugin: Plugin = (editor) => {
    editor.DomComponents.addType('navbar', {
        model: {
            defaults: {
                tagName: 'div',
                attributes: { class: 'gjs-navbar-component' },
                components: [
                    {
                        type: 'text',
                        content: `<nav class="gjs-navbar w-full shadow-sm" style="background-color: #000000;">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex items-center justify-between h-16">
      <div class="flex-shrink-0 flex items-center">
        <span class="font-bold text-xl" style="color: #ffffff;">SocialWall</span>
      </div>
      <div class="flex items-center space-x-8">
        <a href="#" class="text-sm font-medium transition-colors" style="color: #d1d5db;">Home</a>
        <a href="#" class="text-sm font-medium transition-colors" style="color: #d1d5db;">Products</a>
        <a href="#" class="text-sm font-medium transition-colors" style="color: #d1d5db;">Solutions</a>
        <a href="#" class="text-sm font-medium transition-colors" style="color: #d1d5db;">Pricing</a>
        <a href="#" class="text-sm font-medium transition-colors" style="color: #d1d5db;">Resources</a>
        <a href="#" class="text-sm font-medium transition-colors" style="color: #d1d5db;">Contact</a>
      </div>
      <div class="flex items-center">
        <button class="px-4 py-2 rounded-md text-sm font-medium transition-colors" style="background-color: #4f46e5; color: #ffffff;">
          Get Started
        </button>
      </div>
    </div>
  </div>
</nav>`
                    }
                ],
                traits: [
                    {
                        type: 'text',
                        name: 'logoText',
                        label: 'Logo Text',
                        placeholder: 'Enter logo text',
                        changeProp: true,
                    }
                ]
            }
        }
    });

    editor.Blocks.add('navbar', {
        label: 'Navbar',
        category: 'Layout',
        content: {
            type: 'navbar'
        },
        media: '<svg viewBox="0 0 24 24"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>'
    });
};

export default navbarPlugin;