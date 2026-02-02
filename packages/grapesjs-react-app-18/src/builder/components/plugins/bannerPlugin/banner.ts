import type { Plugin } from 'grapesjs';
import styles from './banner.css?inline';
import { addEditorStylesOnce } from '../../../utils/cssUtils';

// Custom Banner plugin
const bannerPlugin: Plugin = (editor) => {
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

    editor.DomComponents.addType('banner', {
        model: {
            defaults: {
                tagName: 'div',
                attributes: { class: 'gjs-banner-component' },
                components: `<div><!-- Banner content is generated dynamically --></div>`,
                traits: [
                    {
                        type: 'text',
                        name: 'title',
                        label: 'Title',
                        placeholder: 'Enter banner title',
                        changeProp: true,
                    },
                    {
                        type: 'text',
                        name: 'imageSrc',
                        label: 'Image URL',
                        changeProp: true,
                    },
                    {
                        type: 'text',
                        name: 'contentText',
                        label: 'Content Text',
                        changeProp: true,
                    },
                    {
                        type: 'text',
                        name: 'ctaText',
                        label: 'CTA Text',
                        changeProp: true,
                    },
                    {
                        type: 'text',
                        name: 'ctaLink',
                        label: 'CTA External Link',
                        changeProp: true,
                    },
                    {
                        type: 'select',
                        name: 'ctaPage',
                        label: 'CTA Page Link',
                        options: getPageOptions(),
                        changeProp: true,
                    }
                ]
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
                const title = model.get('title') || 'The New Hyundai INSTER';
                const imageSrc = model.get('imageSrc') || 'https://dmassets.hyundai.com/is/image/hyundaiautoever/Hyundai_INSTER_Range_KV_Exterior:16x9?wid=1000&hei=1152&fit=wrap,1';
                const contentText = model.get('contentText') || 'OUR AWARD WINNING <br/>NEW ELECTRIC HYUNDAI INSTER';
                const ctaText = model.get('ctaText') || 'Learn More';
                const ctaLink = model.get('ctaLink') || '#';
                const ctaPage = model.get('ctaPage') || '';

                const href = ctaPage || ctaLink;
                const hasCta = model.get('ctaText'); // Only show CTA if text is provided

                const content = `
                    <div class="gjs-banner-component">
                        <div class='gjs-bannner-title'>${title}</div>
                        <div class='gjs-banner-box'>
                            <div class='gjs-banner-image'>
                                <img src="${imageSrc}" alt="${title}" style="width: 100%; height: 100%; object-fit: cover;">
                            </div>
                            <div class='gjs-banner-content'>
                                <div class='gjs-banner-logo'>
                                    <svg width="187" height="24" viewBox="0 0 187 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <g clip-path="url(#clip0_6012_1172)">
                                        <path fill-rule="evenodd" clip-rule="evenodd" d="M174.395 6.08319H166.757C165.475 6.15902 165.116 6.47692 165.116 8.03327V12.3237H174.395V6.08319ZM178.462 2.64756V21.3559H174.395V15.9783H165.116V21.3559H161.05V6.68935C161.05 4.09794 162.099 2.64756 165.116 2.64756H178.462ZM156.983 6.68584V16.8104C156.983 20.0336 155.173 21.3524 152.916 21.3524H140.088V2.64404H152.916C156.38 2.64404 156.983 4.84674 156.983 6.68584ZM152.868 7.8118C152.868 6.78678 152.243 6.07967 151.149 6.07967H144.155V17.7691L151.149 17.7686C152.742 17.6878 152.868 16.7326 152.868 15.9747V7.8118ZM57.1857 2.64404H61.2526V10.018H70.3517V2.64404H74.4186V21.3519H70.3517V13.7173H61.2526V21.3519H57.1857V2.64404ZM81.3888 2.64404L86.4872 10.2922L91.5244 2.64404H96.4627L88.5187 14.6047V21.3524H84.4513V14.6037L76.4521 2.64404H81.3888ZM119.292 2.64404H132.397C134.265 2.64404 136.074 2.9062 136.021 6.68584V21.3524H131.954V8.02976C131.954 6.41866 131.761 6.07967 130.497 6.07967H123.36V21.3524H119.292V2.64404ZM186.596 2.64756V21.3559H182.528V2.64756H186.596ZM98.4966 21.3524H111.601C114.207 21.3524 115.278 20.5986 115.225 16.8421V2.64404H111.158V15.9993C111.158 17.6004 110.965 17.7948 109.701 17.7948H102.564L102.564 2.64404H98.4966V21.3524Z" fill="#044187"/>
                                        <path fill-rule="evenodd" clip-rule="evenodd" d="M28.4788 14.7733C28.8373 16.6265 27.8661 18.1658 27.059 19.6598C26.1626 21.0499 24.6831 22.2447 22.9047 22.0659C18.9142 22.0062 15.014 21.3935 11.3971 20.3022C11.2328 20.2575 11.0686 20.1525 10.9787 20.0033C10.9039 19.7939 11.0088 19.5996 11.158 19.4655C14.461 16.7902 18.3913 15.5502 22.277 14.2495C23.7263 13.8312 25.2661 13.3827 26.8948 13.5921C27.5667 13.682 28.2392 14.1455 28.4788 14.7733ZM42.0932 6.85294C43.9464 8.37715 45.6202 10.4548 45.0522 12.9654C44.1257 16.6717 40.0909 18.6444 36.8777 19.8994C35.129 20.4825 33.3658 21.0806 31.4529 21.2599C31.3333 21.2448 31.139 21.2744 31.1088 21.0951L31.1535 20.8862C33.8735 17.8222 35.9356 14.3856 37.7446 10.9033C38.5812 9.33386 39.3587 7.72026 40.0758 6.13578C40.1803 6.01626 40.2852 5.95649 40.4048 5.9118C41.0767 5.97106 41.5553 6.49436 42.0932 6.85294ZM16.0144 2.90757L15.9546 3.13156C12.0243 7.59973 9.43893 12.7856 6.98814 17.9413C6.51004 18.3897 6.0465 17.7916 5.61309 17.5972C3.43098 16.1629 1.45829 13.8462 2.02629 11.0966C2.93781 7.51034 6.62906 5.59741 9.70812 4.29769C11.5311 3.61016 13.4295 3.05723 15.4318 2.74335C15.6412 2.74285 15.9099 2.71322 16.0144 2.90757ZM35.5178 3.62473C35.7417 3.74425 36.0109 3.78895 36.1455 4.01294C36.265 4.26706 36.026 4.43128 35.8914 4.596C32.7978 7.01666 29.2562 8.36209 25.6393 9.54278C23.8007 9.99126 21.9475 10.7983 19.9005 10.3498C19.4219 10.2303 18.989 9.91643 18.7198 9.45289C18.2116 8.0482 18.8991 6.58376 19.4967 5.35836C20.2887 3.81908 21.6939 2.01062 23.6364 1.98099C27.8209 1.95086 31.7662 2.57862 35.5178 3.62473ZM40.6885 3.74425C43.857 5.47789 47.4438 8.52631 47.0701 12.5912C46.6367 16.3573 43.1247 18.9874 39.9864 20.5718C30.8251 24.9506 17.9579 25.0847 8.49779 21.2594C5.29921 19.9295 1.71241 17.6429 0.366989 14.2053C-0.664051 11.3809 0.590975 8.43692 2.69876 6.4793C7.10717 2.47416 12.7264 1.09961 18.5104 0.307121C24.7875 -0.455235 31.3926 0.217226 37.0118 2.14521C38.2674 2.60876 39.5078 3.11699 40.6885 3.74425Z" fill="#044187"/>
                                        </g>
                                        <defs>
                                        <clipPath id="clip0_6012_1172">
                                        <rect width="186.596" height="24" fill="white"/>
                                        </clipPath>
                                        </defs>
                                    </svg>
                                </div>
                                <div class='gjs-banner-text'>${contentText}</div>
                                ${hasCta ? `<a href="${href}" class="gjs-banner-cta">${ctaText}</a>` : ''}
                            </div>
                        </div>
                    </div>
                `;

                this.el.innerHTML = content;
            }
        }
    });

    editor.Blocks.add('banner', {
        label: 'Banner',
        category: 'Layout',
        content: {
            type: 'banner'
        },
        media: '<svg viewBox="0 0 24 24"><path d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H3V5h18v14z"/></svg>'
    });

    // Use the utility function to inject CSS only once
    editor.on('load', () => {
        addEditorStylesOnce(editor, styles, 'banner-plugin');
    });
};

export default bannerPlugin;