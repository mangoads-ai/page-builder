import type { Plugin } from 'grapesjs';
import styles from '../../global.css?inline';

// Custom Branching plugin
const branchingPlugin: Plugin = (editor) => {
    // Add Branching component
    editor.DomComponents.addType('branching', {
        model: {
            defaults: {
                tagName: 'div',
                attributes: {
                    'data-live2-l1-branching-embed': '1',
                    'data-live2-l1-branching-picked-up': '0',
                    'data-live2-l1-branching-loaded': '0',
                    'data-live2-l1-branching-embed-id': 'on311turs9',
                    'data-live2-l1-branching-team-id': '658bcc6c56cf10b7593691bd',
                    'data-live2-l1-branching-layout-type': 'TV',
                    'data-live2-l1-branching-sfcc-base-url': 'https://www.toyotabharat.com/',
                    'data-live2-l1-branching-selected-currency': 'INR'
                },
                components: [
                    {
                        tagName: 'div',
                        attributes: { class: 'live2-container' }
                    },

                    {
                        tagName: 'script',
                        attributes: {
                            src: 'https://storage.googleapis.com/uploads-live2ai-dev/assets/sdk/l1-branching/live2ai-embed-sdk-11.js',
                            defer: true,
                            async: true
                        }
                    },
                    {
                        tagName: 'div',
                        attributes: {
                            class: 'live2-custom-css',
                            style: 'display: none !important;',
                        },
                        // content: `.carousel__item{margin: 0px !important}.carousel__item[data-current="true"]{width: 80% !important; height: 100% !important; left: 38% !important; margin: 0px !important; } .custom-video{width: 100% !important; object-fit: cover !important;} .top_navigation_mobile{ left: 2% !important; right: 1% !important} `,
                    }
                ],
                traits: [
                    {
                        type: 'text',
                        name: 'data-live2-l1-branching-embed-id',
                        label: 'Embed ID'
                    },
                    {
                        type: 'text',
                        name: 'data-live2-l1-branching-team-id',
                        label: 'Team ID'
                    },
                    {
                        type: 'select',
                        name: 'data-live2-l1-branching-layout-type',
                        label: 'Layout Type',
                        options: [
                            { id: 'TV', name: 'TV' },
                            { id: 'Mobile', name: 'Mobile' },
                            { id: 'Desktop', name: 'Desktop' }
                        ]
                    },
                    {
                        type: 'text',
                        name: 'data-live2-l1-branching-sfcc-base-url',
                        label: 'SFCC Base URL'
                    },
                    {
                        type: 'select',
                        name: 'data-live2-l1-branching-selected-currency',
                        label: 'Currency',
                        options: [
                            { id: 'INR', name: 'INR' },
                            { id: 'USD', name: 'USD' },
                            { id: 'EUR', name: 'EUR' },
                            { id: 'GBP', name: 'GBP' }
                        ]
                    },
                    {
                        type: 'textarea',
                        name: 'customCss',
                        label: 'Custom CSS',
                        changeProp: true,
                    }
                ],
                style: {
                    'width': '100%',
                    'min-height': '400px',
                    'background-color': '#191A1F',
                    'border': '0px ',
                    'padding': '24px',
                    'max-width': '72rem',
                    'margin-left': 'auto',
                    'margin-right': 'auto',
                    'padding-top': '1.5rem',
                    'padding-right': '1.5rem',
                    'padding-bottom': '1.5rem',
                    'padding-left': '1.5rem',
                }
            },
            init() {
                this.on('change:customCss', this.handleCustomCssChange);
            },
            handleCustomCssChange() {
                const customCss = this.get('customCss') || '';
                // Update the content of the live2-custom-css element
                const customCssComponent = this.components().at(2);
                if (customCssComponent) {
                    customCssComponent.components(`<style>${customCss}</style>`);
                }
            }
        },
        view: {
            onRender() {
                // Initialize Branching when component is rendered
                const el = this.el;
                if (window.Live2) {
                    // Re-initialize the branching
                    setTimeout(() => {
                        if (window.Live2.init) {
                            window.Live2.init();
                        }
                    }, 100);
                } else {
                    // If SDK not loaded, try to initialize when it loads
                    const checkAndInit = () => {
                        if (window.Live2) {
                            if (window.Live2.init) {
                                window.Live2.init();
                            }
                        } else {
                            setTimeout(checkAndInit, 500);
                        }
                    };
                    checkAndInit();
                }
            }
        }
    });

    // Add Branching block
    editor.Blocks.add('branching', {
        label: 'Branching',
        category: 'Extra',
        content: {
            type: 'branching'
        },
        media: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>'
    });

    editor.on('load', () => {
        editor.addStyle(styles);
    });
};

export default branchingPlugin;