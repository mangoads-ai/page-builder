import type { Plugin } from 'grapesjs';
import styles from './certifiedUserCars.css?inline';
import { addEditorStylesOnce } from '../../../utils/cssUtils';

const certifiedUserCarsPlugin: Plugin = (editor) => {
  // Helper function to get page options for linking
  const getPageOptions = () => {
    const pages = editor.Pages.getAll();
    const options = [{ id: '', name: 'None' }];
    pages.forEach((page: any, index: number) => {
      options.push({
        id: index === 0 ? 'index.html' : `page-${page.getId()}.html`,
        name: page.getName() || page.getId()
      });
    });
    if (options.length > 1) {
      options[0].name = 'Select a page';
    }
    return options;
  };

  // Command to add a new car item
  editor.Commands.add('add-car-item', {
    run(editor, sender, opts = {}) {
      const selected = editor.getSelected();
      if (selected && selected.is('certified-used-cars')) {
        const traits = selected.get('traits');
        const carItemTraits = traits && traits.filter((trait: any) => trait.get('name').startsWith('title'));
        const nextItemNum = carItemTraits && carItemTraits.length + 1;

        // Limit the number of cards to a maximum of 3
        if (carItemTraits && carItemTraits.length >= 3) {
          // You can optionally add a notification here, e.g., editor.Notifier.warning('Maximum of 3 cards reached.');
          return;
        }

        selected.addTrait({
          type: 'text',
          name: `title${nextItemNum}`,
          label: `Item ${nextItemNum} Title`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `para${nextItemNum}`,
          label: `Item ${nextItemNum} Paragraph`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `image${nextItemNum}`,
          label: `Item ${nextItemNum} Image URL`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'text',
          name: `link${nextItemNum}`,
          label: `Item ${nextItemNum} External Link`,
          changeProp: true,
        } as any);

        selected.addTrait({
          type: 'select',
          name: `pageLink${nextItemNum}`,
          label: `Item ${nextItemNum} Page Link`,
          options: getPageOptions(),
          changeProp: true,
        } as any);

        selected.trigger('change:traits');
      }
    }
  });

  // Command to remove the last car item
  editor.Commands.add('remove-car-item', {
    run(editor, sender, opts = {}) {
      const selected = editor.getSelected();
      if (selected && selected.is('certified-used-cars')) {
        const traits = selected.get('traits');
        const carItemTraits = traits && traits.filter((trait: any) => trait.get('name').startsWith('title'));
        const currentItemCount = carItemTraits ? carItemTraits.length : 0;

        // Don't remove the last item
        if (currentItemCount <= 1) {
          // Use editor.log instead of Notifier
          editor.log('Cannot remove the last item.', { ns: 'certified-user-cars' });
          return;
        }

        // Remove traits for the last item
        selected.removeTrait(`title${currentItemCount}`);
        selected.removeTrait(`para${currentItemCount}`);
        selected.removeTrait(`image${currentItemCount}`);
        selected.removeTrait(`link${currentItemCount}`);
        selected.removeTrait(`pageLink${currentItemCount}`);
      }
    }
  });

  editor.DomComponents.addType('certified-used-cars', {
    model: {
      defaults: {
        tagName: 'div',
        attributes: { class: 'gjs-certified-used-cars-component' },
        components: `
          <div class="gjs-certified-used-cars">
            <div class="gjs-certified-used-cars-container">
              <div class="gjs-lower-half">
                <div class="gjs-cus-items">
                  <!-- Items will be dynamically generated here -->
                </div>
              </div>
            </div>
          </div>
        `,
        traits: [
          {
            type: 'text',
            name: 'title1',
            label: 'Item 1 Title',
            changeProp: true,
          },
          {
            type: 'text',
            name: 'para1',
            label: 'Item 1 Paragraph',
            changeProp: true,
          },
          {
            type: 'text',
            name: 'image1',
            label: 'Item 1 Image URL',
            changeProp: true,
          },
          {
            type: 'text',
            name: 'link1',
            label: 'Item 1 External Link',
            changeProp: true,
          },
          {
            type: 'select',
            name: 'pageLink1',
            label: 'Item 1 Page Link',
            options: getPageOptions(),
            changeProp: true,
          },
          {
            type: 'button',
            name: 'addCarItem',
            label: 'Add Item',
            command: 'add-car-item',
            changeProp: true,
          },
          {
            type: 'button',
            name: 'removeCarItem',
            label: 'Remove Item',
            command: 'remove-car-item',
            changeProp: true,
          },
        ],
        style: {
          'background-color': '#191A1F'
        }
      }
    },
    view: {
      init() {
        this.listenTo(this.model, 'change', this.updateContent);
      },
      onRender() {
        this.updateContent();
      },
      updateContent() {
        const model = this.model;
        const traits = model.get('traits');
        let itemCount = 1;
        if (traits) {
          const titleTraits = traits.filter((trait: any) => trait.get('name').startsWith('title'));
          itemCount = titleTraits.length;
        }

        let itemsHtml = '';
        for (let i = 0; i < itemCount; i++) {
          const itemNum = i + 1;
          const title = model.get(`title${itemNum}`) || `Item ${itemNum} Title`;
          const para = model.get(`para${itemNum}`) || `Item ${itemNum} description.`;
          const image = model.get(`image${itemNum}`) || 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=296&q=80';
          const link = model.get(`link${itemNum}`) || '';
          const pageLink = model.get(`pageLink${itemNum}`) || '';

          const href = pageLink || link || '#';
          const isClickable = pageLink || link;

          const itemContent = `
            <div class="gjs-cus-image">
              <img src="${image}" alt="${title}" />
            </div>
            <div class="gjs-cus-details">
              <div class="gjs-cus-title">${title}</div>
              <div class="gjs-cus-para">${para}</div>
            </div>
          `;

          if (isClickable) {
            itemsHtml += `<a href="${href}" class="gjs-cus-item-link"><div class="gjs-cus-item">${itemContent}</div></a>`;
          } else {
            itemsHtml += `<div class="gjs-cus-item">${itemContent}</div>`;
          }
        }

        const content = `
          <div class="gjs-certified-used-cars">
            <div class="gjs-certified-used-cars-container">
              <div class="gjs-lower-half">
                <div class="gjs-cus-items">
                  ${itemsHtml}
                </div>
              </div>
            </div>
          </div>
        `;

        this.el.innerHTML = content;
      }
    }
  });

  editor.Blocks.add('certified-user-cars', {
    label: 'Certified Used Cars',
    category: 'Components',
    content: {
      type: 'certified-used-cars'
    },
    media: '<svg viewBox="0 0 24 24"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.22.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>'
  });

  // Use the utility function to inject CSS only once
  editor.on('load', () => {
    addEditorStylesOnce(editor, styles, 'certified-user-cars-plugin');
  });
};

export default certifiedUserCarsPlugin;