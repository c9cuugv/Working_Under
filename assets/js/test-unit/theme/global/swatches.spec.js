jest.mock('@bigcommerce/stencil-utils', () => ({
    __esModule: true,
    default: {
        api: {
            product: {
                getById: jest.fn(),
            },
            productAttributes: {
                optionChange: jest.fn(),
            },
        },
        tools: {
            imageSrcset: {
                getSrcset: jest.fn(),
            },
        },
    },
}));

import utils from '@bigcommerce/stencil-utils';
import SwatchLoader from '../../../theme/global/swatches';

describe('SwatchLoader', () => {
    let container;
    let image;
    let loader;

    beforeEach(() => {
        document.body.innerHTML = `
            <article class="card">
                <a class="card-figure__link" href="/sample-product">
                    <img
                        class="card-image"
                        src="https://cdn.example.com/original.jpg"
                        srcset="https://cdn.example.com/original.jpg 320w"
                        data-srcset="https://cdn.example.com/original.jpg 320w"
                        alt="Original"
                    />
                </a>
                <div
                    class="card-swatches"
                    data-product-id="77"
                    data-image-size="320w"
                ></div>
            </article>
        `;

        container = document.querySelector('.card-swatches');
        image = document.querySelector('.card-image');
        loader = new SwatchLoader();
        utils.api.product.getById.mockReset();
        utils.api.productAttributes.optionChange.mockReset();
        utils.tools.imageSrcset.getSrcset.mockReset();
    });

    it('injects fetched swatches into eligible cards', async () => {
        utils.api.product.getById.mockImplementation((productId, options, callback) => {
            callback(null, '<button type="button" class="card-swatch" data-option-id="12" data-option-value-id="44">Blue</button>');
        });

        await loader.loadAll();

        expect(utils.api.product.getById).toHaveBeenCalledTimes(1);
        expect(utils.api.product.getById.mock.calls[0][0]).toEqual(77);
        expect(utils.api.product.getById.mock.calls[0][1]).toEqual({ template: 'products/swatches' });
        expect(container.querySelector('.card-swatch')).not.toBeNull();
    });

    it('hides the mount when fetched markup is empty', async () => {
        utils.api.product.getById.mockImplementation((productId, options, callback) => {
            callback(null, '   ');
        });

        await loader.load(container);

        expect(container.hidden).toBe(true);
        expect(container.innerHTML).toEqual('');
    });

    it('updates active swatch and card image on click', async () => {
        utils.api.product.getById.mockImplementation((productId, options, callback) => {
            callback(null, `
                <button
                    type="button"
                    class="card-swatch"
                    data-option-id="12"
                    data-option-value-id="44"
                    aria-label="Blue"
                >
                    Blue
                </button>
            `);
        });
        utils.api.productAttributes.optionChange.mockImplementation((productId, params, callback) => {
            callback(null, {
                data: {
                    image: {
                        data: {
                            src: 'unused-by-mock-helper',
                        },
                        alt: 'Blue variant',
                    },
                },
            });
        });
        utils.tools.imageSrcset.getSrcset.mockImplementation((data, sizes) => {
            if (sizes) {
                return 'https://cdn.example.com/blue-320w.jpg';
            }

            return 'https://cdn.example.com/blue-320w.jpg 320w, https://cdn.example.com/blue-640w.jpg 640w';
        });

        await loader.load(container);

        container.querySelector('.card-swatch').click();

        expect(utils.api.productAttributes.optionChange).toHaveBeenCalledTimes(1);
        expect(utils.api.productAttributes.optionChange.mock.calls[0][0]).toEqual(77);
        expect(utils.api.productAttributes.optionChange.mock.calls[0][1]).toContain('product_id=77');
        expect(utils.api.productAttributes.optionChange.mock.calls[0][1]).toContain('attribute%5B12%5D=44');
        expect(container.querySelector('.card-swatch').classList.contains('is-active')).toBe(true);
        expect(image.getAttribute('src')).toEqual('https://cdn.example.com/blue-320w.jpg');
        expect(image.getAttribute('srcset')).toContain('https://cdn.example.com/blue-640w.jpg');
        expect(image.getAttribute('data-srcset')).toContain('https://cdn.example.com/blue-640w.jpg');
        expect(image.getAttribute('alt')).toEqual('Blue variant');
    });
});
