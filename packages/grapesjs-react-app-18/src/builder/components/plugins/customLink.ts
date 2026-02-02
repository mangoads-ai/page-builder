import type { Plugin } from 'grapesjs';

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
                    }
                });
            }
        });
    });
};

export default customLinkPlugin;