import type { Plugin } from 'grapesjs';
import styles from '../../global.css?inline';
import { addEditorStylesOnce } from '../../utils/cssUtils';

// Custom SocialStories plugin
const socialStoriesPlugin: Plugin = (editor) => {
    // Add SocialStories component
    editor.DomComponents.addType('social-stories', {
        model: {
            defaults: {
                tagName: 'div',
                attributes: {
                    'data-live2-embed': '1',
                    'data-live2-picked-up': '0',
                    'data-live2-loaded': '0',
                    'data-live2-embed-id': 'svl44csh2p'
                },
                components: [
                    {
                        tagName: 'div',
                        attributes: { class: 'live2-container' }
                    },
                    {
                        tagName: 'script',
                        attributes: {
                            src: 'https://cdn.live2.ai/assets/sdk/latest/live2ai-embed-sdk.js',
                            async: true,
                            defer: true
                        }
                    }
                ],
                traits: [
                    {
                        type: 'text',
                        name: 'data-live2-embed-id',
                        label: 'Embed ID'
                    }
                ],
                style: {
                    width: '100%',
                    'background-color': '#191A1F',
                    'border': ' 0px',
                    'padding': '24px',
                    'max-width': '72rem',
                    'margin-left': 'auto',
                    'margin-right': 'auto',
                    'padding-top': '1.5rem',
                    'padding-right': '1.5rem',
                    'padding-bottom': '1.5rem',
                    'padding-left': '1.5rem'
                }
            },
            init() {
                // Listen for changes to the embed ID trait
                this.on('change:data-live2-embed-id', this.updateEmbedId);
            },
            updateEmbedId() {
                // Update the attribute when the trait changes
                const embedId = this.get('data-live2-embed-id');
                this.addAttributes({ 'data-live2-embed-id': embedId });

                // Trigger re-render to update the component on canvas
                this.emit('change:attributes');
            }
        },
        view: {
            onRender() {
                // Reset Live2 component attributes for proper initialization in exported version
                const element = this.el;
                element.setAttribute('data-live2-picked-up', '0');
                element.setAttribute('data-live2-loaded', '0');

                // Initialize SocialStories when component is rendered
                if (window.Live2) {
                    // Re-initialize the social stories
                    setTimeout(() => {
                        // Check if there's an init function for stories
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

    // Add SocialStories block
    editor.Blocks.add('social-stories', {
        label: 'Social Stories',
        category: 'Extra',
        content: {
            type: 'social-stories'
        },
        media: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>'
    });

    // Use the utility function to inject CSS only once
    editor.on('load', () => {
        addEditorStylesOnce(editor, styles, 'social-stories-plugin');
    });
};

export default socialStoriesPlugin;