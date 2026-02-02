import type { Plugin } from 'grapesjs';
import styles from './carModelGrid.css?inline';
import { addEditorStylesOnce } from '../../../utils/cssUtils';

// Custom Car Model Grid plugin
const carModelGridPlugin: Plugin = (editor) => {
  // Add command for adding cards
  editor.Commands.add('add-card', {
    run(editor, sender, opts = {}) {
      const selected = editor.getSelected();
      if (selected && selected.is('car-model-grid')) {
        // Get current number of cards
        const traits = selected.get('traits');
        const cardTraits = traits ? traits.filter((trait: any) =>
          trait.get('name').startsWith('cardTitle') ||
          trait.get('name').startsWith('cardDescription') ||
          trait.get('name').startsWith('cardPrice') ||
          trait.get('name').startsWith('cardImage') ||
          trait.get('name').startsWith('cardKms') ||
          trait.get('name').startsWith('cardPower') ||
          trait.get('name').startsWith('cardFuel') ||
          trait.get('name').startsWith('cardLocation')
        ) : [];

        // Calculate next card number
        const cardCount = cardTraits.length / 8; // 8 traits per card
        const nextCardNum = cardCount + 1;

        // Add new traits for the card
        selected.addTrait({
          type: 'text',
          name: `cardTitle${nextCardNum}`,
          label: `Card ${nextCardNum} Title`,
          placeholder: `Enter title for card ${nextCardNum}`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `cardDescription${nextCardNum}`,
          label: `Card ${nextCardNum} Description`,
          placeholder: `Enter description for card ${nextCardNum}`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `cardPrice${nextCardNum}`,
          label: `Card ${nextCardNum} Price`,
          placeholder: `Enter price for card ${nextCardNum}`,
          changeProp: true,
        } as any);

        // Add button trait for image selection from gallery
        selected.addTrait({
          type: 'button',
          name: `cardImage${nextCardNum}`,
          label: `Card ${nextCardNum} Image`,
          text: 'Select from Gallery',
          command: `open-gallery-modal-${nextCardNum}`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `cardKms${nextCardNum}`,
          label: `Card ${nextCardNum} Kms`,
          placeholder: `Enter kms for card ${nextCardNum}`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `cardPower${nextCardNum}`,
          label: `Card ${nextCardNum} Power`,
          placeholder: `Enter power for card ${nextCardNum}`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `cardFuel${nextCardNum}`,
          label: `Card ${nextCardNum} Fuel`,
          placeholder: `Enter fuel type for card ${nextCardNum}`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `cardLocation${nextCardNum}`,
          label: `Card ${nextCardNum} Location`,
          placeholder: `Enter location for card ${nextCardNum}`,
          changeProp: true,
        } as any);

        // Trigger update to re-render the component
        selected.trigger('change:traits');
      }
    }
  });

  // Add commands for opening gallery modals for each card
  for (let i = 1; i <= 20; i++) { // Support up to 20 cards
    editor.Commands.add(`open-gallery-modal-${i}`, {
      run(editor) {
        const selected = editor.getSelected();
        if (selected && selected.is('car-model-grid')) {
          // Trigger a custom event that can be handled by the React app
          const event = new CustomEvent('openGalleryModal', {
            detail: {
              cardNumber: i,
              onSelect: (imageUrl: string) => {
                selected.set(`cardImage${i}`, imageUrl);
                selected.trigger(`change:cardImage${i}`);
              }
            }
          });
          window.dispatchEvent(event);
        }
      }
    });
  }

  // Add command for removing cards
  editor.Commands.add('remove-card', {
    run(editor, sender, opts = {}) {
      const selected = editor.getSelected();
      if (selected && selected.is('car-model-grid')) {
        // Get current number of cards
        const traits = selected.get('traits');
        const cardTraits = traits ? traits.filter((trait: any) =>
          trait.get('name').startsWith('cardTitle')
        ) : [];

        // If we have more than one card, remove the last one
        if (cardTraits.length > 1) {
          const cardNumToRemove = cardTraits.length;

          // Remove traits for the card
          const traitsToRemove = [
            `cardTitle${cardNumToRemove}`,
            `cardDescription${cardNumToRemove}`,
            `cardPrice${cardNumToRemove}`,
            `cardImage${cardNumToRemove}`,
            `cardKms${cardNumToRemove}`,
            `cardPower${cardNumToRemove}`,
            `cardFuel${cardNumToRemove}`,
            `cardLocation${cardNumToRemove}`
          ];

          traitsToRemove.forEach(traitName => {
            if (traits) {
              // Find the trait by name and remove it by name
              selected.removeTrait(traitName);
            }
          });

          // Trigger update to re-render the component
          selected.trigger('change:traits');
        }
      }
    }
  });

  editor.DomComponents.addType('car-model-grid', {
    model: {
      defaults: {
        tagName: 'div',
        attributes: { class: 'gjs-car-model-grid-component' },
        components: [
          {
            type: 'text',
            content: `<div class="gjs-car-model-grid">
  <div class="gjs-car-model-grid-container">
    <div class="gjs-car-model-grid-items">
      <!-- Sample Car Model Card -->
      <div class="gjs-car-model-item" style="background-color: #1f2937;">
        <div class="gjs-car-model-image">
          <img src="https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=600&q=80" alt="Sample Car">
        </div>
        <div class="gjs-car-model-details">
          <div class=" gjs-car-model-title">Sample Car</div>
          <div class="text-sm mb-3">Sample description</div>
          <div class="flex justify-between items-center  gjs-car-model-price-container" >
            <div class=" gjs-car-model-price">$35,000</div>
            <div class='gjs-car-model-price-left-container'>
            <div class='gjs-car-model-price-left'>Fair Price</div>
            <div class='gjs-car-model-price-left-bottom'>
              <div class='gjs-car-model-price-left-bottom-box-filled'></div>
              <div class='gjs-car-model-price-left-bottom-box-filled'></div>
              <div class='gjs-car-model-price-left-bottom-box-filled'></div>
              <div class='gjs-car-model-price-left-bottom-box-empty'></div>
              <div class='gjs-car-model-price-left-bottom-box-empty'></div>
            </div>
            </div>
            
          </div>
          <div class='gjs-car-model-description'>
            <div class='gjs-car-model-description-item'>120.000kms</div>
            <div class='divider'></div>
            <div class='gjs-car-model-description-item'>90 kW (120 PS)</div>
            <div class='divider'></div>
            <div class='gjs-car-model-description-item'>Benzin</div>
          </div>
          <div class='location-container'>
            <div class='location-logo'>
              <svg width="16" height="17" viewBox="0 0 16 17" fill="none" xmlns="http://www.w3.org/2000/svg">
<path fill-rule="evenodd" clip-rule="evenodd" d="M7.99867 2.37549C5.512 2.37549 3.5 4.50482 3.5 6.82682C3.5 9.97549 7.99867 15.1255 7.99867 15.1255C7.99867 15.1255 12.5 9.97682 12.5 6.82682C12.5 4.50482 10.488 2.37549 7.99867 2.37549ZM8 8.50082C7.50279 8.50029 7.0261 8.30254 6.67452 7.95096C6.32295 7.59939 6.1252 7.1227 6.12467 6.62549C6.12537 6.12834 6.32318 5.65175 6.67472 5.30021C7.02626 4.94867 7.50285 4.75086 8 4.75015C8.49721 4.75068 8.9739 4.94843 9.32548 5.30001C9.67705 5.65159 9.8748 6.12828 9.87533 6.62549C9.87498 7.12275 9.67729 7.59954 9.32567 7.95116C8.97405 8.30278 8.49726 8.50047 8 8.50082Z" fill="#BEBEBE"/>
</svg>

            </div>
            <div class='location'> Sample Location</div>
        </div>

      </div>
      </div>
    </div>
  </div>
</div>`
          }
        ],
        traits: [
          {
            type: 'text',
            name: 'cardTitle1',
            label: 'Card 1 Title',
            placeholder: 'Enter title for card 1',
            changeProp: true,
          } as any,
          {
            type: 'text',
            name: 'cardDescription1',
            label: 'Card 1 Description',
            placeholder: 'Enter description for card 1',
            changeProp: true,
          } as any,
          {
            type: 'text',
            name: 'cardPrice1',
            label: 'Card 1 Price',
            placeholder: 'Enter price for card 1',
            changeProp: true,
          } as any,
          {
            type: 'button',
            name: 'cardImage1',
            label: 'Card 1 Image',
            text: 'Select from Gallery',
            command: 'open-gallery-modal-1',
            changeProp: true,
          } as any,
          {
            type: 'text',
            name: 'cardKms1',
            label: 'Card 1 Kms',
            placeholder: 'Enter kms for card 1',
            changeProp: true,
          } as any,
          {
            type: 'text',
            name: 'cardPower1',
            label: 'Card 1 Power',
            placeholder: 'Enter power for card 1',
            changeProp: true,
          } as any,
          {
            type: 'text',
            name: 'cardFuel1',
            label: 'Card 1 Fuel',
            placeholder: 'Enter fuel type for card 1',
            changeProp: true,
          } as any,
          {
            type: 'text',
            name: 'cardLocation1',
            label: 'Card 1 Location',
            placeholder: 'Enter location for card 1',
            changeProp: true,
          } as any,
          {
            type: 'button',
            name: 'addCard',
            label: 'Add Card',
            command: 'add-card',
            changeProp: true,
          } as any,
          {
            type: 'button',
            name: 'removeCard',
            label: 'Remove Card',
            command: 'remove-card',
            changeProp: true,
          } as any
        ]
      }
    },
    view: {
      init() {
        // Debounce function to limit API calls
        this.debounce = (func: Function, wait: number) => {
          let timeout: any;
          return function executedFunction(...args: any[]) {
            const later = () => {
              clearTimeout(timeout);
              func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
          };
        };

        // Create debounced version of updateContent
        this.debouncedUpdateContent = this.debounce(this.updateContent.bind(this), 300);

        // Listen for trait changes and update the component with debouncing
        // Remove the general 'change:traits' listener to prevent double rendering
        this.listenTo(this.model, 'change:cardTitle1 change:cardDescription1 change:cardPrice1 change:cardImage1 change:cardKms1 change:cardPower1 change:cardFuel1 change:cardLocation1', this.debouncedUpdateContent);
      },
      onRender() {
        // Initialize the component when it's rendered
        this.updateContent();
      },
      updateContent() {
        // Re-render the entire component with updated values
        const model = this.model;

        // Count the number of cards by checking traits
        let cardCount = 1; // Default to 1 card
        const traits = model.get('traits');
        if (traits) {
          const cardTraits = traits.filter((trait: any) =>
            trait.get('name').startsWith('cardTitle')
          );
          cardCount = cardTraits.length;
        }

        // Generate cards dynamically
        let cardsHtml = '';
        for (let i = 0; i < cardCount; i++) {
          const cardNum = i + 1;
          const title = model.get(`cardTitle${cardNum}`) || `Sample Car ${cardNum}`;
          const description = model.get(`cardDescription${cardNum}`) || `Sample description for car ${cardNum}`;
          const price = model.get(`cardPrice${cardNum}`) || `$${(30 + cardNum * 5) * 1000}`;
          // Get image from the model, with a fallback if not set
          const image = model.get(`cardImage${cardNum}`) || `https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=600&q=80`;
          const kms = model.get(`cardKms${cardNum}`) || `${100 + cardNum * 20}.000kms`;
          const power = model.get(`cardPower${cardNum}`) || `${80 + cardNum * 10} kW (${110 + cardNum * 15} PS)`;
          const fuel = model.get(`cardFuel${cardNum}`) || 'Benzin';
          const location = model.get(`cardLocation${cardNum}`) || 'Sample Location';

          cardsHtml += `
      <!-- Car Model ${cardNum} -->
      <div class="gjs-car-model-item" style="background-color: #1f2937;">
        <div class="gjs-car-model-image">
          <img src="${image}" alt="${title}">
        </div>
        <div class="gjs-car-model-details">
          <div class=" gjs-car-model-title">${title}</div>
          <div class="text-sm mb-3">${description}</div>
          <div class="flex justify-between items-center  gjs-car-model-price-container" >
            <div class=" gjs-car-model-price">${price}</div>
            <div class='gjs-car-model-price-left-container'>
            <div class='gjs-car-model-price-left'>Fair Price</div>
            <div class='gjs-car-model-price-left-bottom'>
              <div class='gjs-car-model-price-left-bottom-box-filled'></div>
              <div class='gjs-car-model-price-left-bottom-box-filled'></div>
              <div class='gjs-car-model-price-left-bottom-box-filled'></div>
              <div class='gjs-car-model-price-left-bottom-box-empty'></div>
              <div class='gjs-car-model-price-left-bottom-box-empty'></div>
            </div>
            </div>
            
          </div>
          <div class='gjs-car-model-description'>
            <div class='gjs-car-model-description-item'>${kms}</div>
            <div class='divider'></div>
            <div class='gjs-car-model-description-item'>${power}</div>
            <div class='divider'></div>
            <div class='gjs-car-model-description-item'>${fuel}</div>
          </div>
          <div class='location-container'>
            <div class='location-logo'>
              <svg width="16" height="17" viewBox="0 0 16 17" fill="none" xmlns="http://www.w3.org/2000/svg">
<path fill-rule="evenodd" clip-rule="evenodd" d="M7.99867 2.37549C5.512 2.37549 3.5 4.50482 3.5 6.82682C3.5 9.97549 7.99867 15.1255 7.99867 15.1255C7.99867 15.1255 12.5 9.97682 12.5 6.82682C12.5 4.50482 10.488 2.37549 7.99867 2.37549ZM8 8.50082C7.50279 8.50029 7.0261 8.30254 6.67452 7.95096C6.32295 7.59939 6.1252 7.1227 6.12467 6.62549C6.12537 6.12834 6.32318 5.65175 6.67472 5.30021C7.02626 4.94867 7.50285 4.75086 8 4.75015C8.49721 4.75068 8.9739 4.94843 9.32548 5.30001C9.67705 5.65159 9.8748 6.12828 9.87533 6.62549C9.87498 7.12275 9.67729 7.59954 9.32567 7.95116C8.97405 8.30278 8.49726 8.50047 8 8.50082Z" fill="#BEBEBE"/>
</svg>

            </div>
            <div class='location'> ${location}</div>
        </div>

      </div>
      </div>`;
        }

        // Generate the complete HTML with updated values
        const content = `<div class="gjs-car-model-grid">
  <div class="gjs-car-model-grid-container">
    <div class="gjs-car-model-grid-items">
      ${cardsHtml}
    </div>
  </div>
</div>`;

        // Update the component's content
        this.el.innerHTML = content;
      }
    }
  });

  editor.Blocks.add('car-model-grid', {
    label: 'Car Model Grid',
    category: 'Components',
    content: {
      type: 'car-model-grid'
    },
    media: '<svg viewBox="0 0 24 24"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.22.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>'
  });

  // Use the utility function to inject CSS only once
  editor.on('load', () => {
    addEditorStylesOnce(editor, styles, 'car-model-grid-plugin');
  });
};

export default carModelGridPlugin;