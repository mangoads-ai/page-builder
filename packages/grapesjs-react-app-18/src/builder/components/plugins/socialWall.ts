import type { Plugin } from 'grapesjs';
import styles from '../../global.css?inline';

// Custom SocialWall plugin
const socialWallPlugin: Plugin = (editor) => {
    // Add SocialWall component
    editor.DomComponents.addType('social-wall', {
        model: {
            defaults: {
                tagName: 'div',
                attributes: {
                    'data-live2-social-wall-embed': '1',
                    'data-live2-social-wall-picked-up': '0',
                    'data-live2-social-wall-loaded': '0',
                    'data-live2-social-wall-embed-id': '61xi4j7d54',
                    'data-live2-social-wall-team-id': '682b38b0bdad80b533a97863',
                    'data-live2-product': 'socialwall',
                    'data-live2-language': 'ja'
                },
                components: [
                    {
                        tagName: 'div',
                        attributes: { class: 'live2-container' }
                    },
                    {
                        tagName: 'script',
                        attributes: {
                            src: 'https://cdn.live2.ai/assets/social-wall-sdk/latest/live2ai-embed-sdk.js',
                            async: true,
                            defer: true
                        }
                    }
                ],
                traits: [
                    {
                        type: 'text',
                        name: 'data-live2-social-wall-embed-id',
                        label: 'Embed ID'
                    },
                    {
                        type: 'text',
                        name: 'data-live2-social-wall-team-id',
                        label: 'Team ID'
                    },
                    {
                        type: 'select',
                        name: 'data-live2-language',
                        label: 'Language',
                        options: [
                            { id: 'ja', value: 'ja', name: 'Japanese' },
                            { id: 'en', value: 'en', name: 'English' },
                            { id: 'es', value: 'es', name: 'Spanish' },
                            { id: 'fr', value: 'fr', name: 'French' },
                            { id: 'de', value: 'de', name: 'German' }
                        ]
                    }
                ],
                style: {
                    'width': '100%',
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
            }
        },
        view: {
            onRender() {
                // Reset Live2 component attributes for proper initialization in exported version
                const element = this.el;
                element.setAttribute('data-live2-social-wall-picked-up', '0');
                element.setAttribute('data-live2-social-wall-loaded', '0');

                // Initialize SocialWall when component is rendered
                if (window.Live2 && window.Live2.SocialWall) {
                    // Re-initialize the social wall
                    setTimeout(() => {
                        window.Live2!.SocialWall!.init();
                    }, 100);
                } else {
                    // If SDK not loaded, try to initialize when it loads
                    const checkAndInit = () => {
                        if (window.Live2 && window.Live2.SocialWall) {
                            window.Live2.SocialWall.init();
                        } else {
                            setTimeout(checkAndInit, 500);
                        }
                    };
                    checkAndInit();
                }
            }
        }
    });

    // Add SocialWall block
    editor.Blocks.add('social-wall', {
        label: 'Social Wall',
        category: 'Extra',
        content: {
            type: 'social-wall'
        },
        media: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>'
    });

    editor.on('load', () => {
        editor.addStyle(styles);
    });
};

export default socialWallPlugin;