import utils from '@bigcommerce/stencil-utils';

const SELECTORS = {
    container: '.card-swatches[data-product-id]',
    swatch: '.card-swatch',
    image: '.card-image, .listItem-image',
};

export default class SwatchLoader {
    constructor(context = {}) {
        this.context = context;
    }

    loadAll(root = document) {
        const scope = root instanceof Element ? root : document;
        const containers = Array.from(scope.querySelectorAll(SELECTORS.container));

        return Promise.all(containers.map(container => this.load(container)));
    }

    load(container) {
        if (!container || container.dataset.swatchState === 'loaded' || container.dataset.swatchState === 'loading') {
            return Promise.resolve();
        }

        container.dataset.swatchState = 'loading';
        const productId = Number(container.dataset.productId);

        return new Promise((resolve) => {
            utils.api.product.getById(productId, { template: 'products/swatches' }, (err, response) => {
                const markup = err ? '' : String(response || '').trim();

                if (!markup) {
                    container.hidden = true;
                    container.innerHTML = '';
                    container.dataset.swatchState = 'empty';
                    resolve();
                    return;
                }

                container.innerHTML = markup;
                container.hidden = false;
                container.dataset.swatchState = 'loaded';
                this.bind(container);
                resolve();
            });
        });
    }

    bind(container) {
        if (container.dataset.swatchesBound === 'true') {
            return;
        }

        container.addEventListener('click', (event) => {
            const swatch = event.target.closest(SELECTORS.swatch);

            if (!swatch) {
                return;
            }

            event.preventDefault();
            this.updateCardImage(container, swatch);
        });

        container.dataset.swatchesBound = 'true';
    }

    setActiveSwatch(container, activeSwatch) {
        container.querySelectorAll(SELECTORS.swatch).forEach((swatch) => {
            swatch.classList.toggle('is-active', swatch === activeSwatch);
        });
    }

    updateCardImage(container, swatch) {
        const productId = Number(container.dataset.productId);
        const optionId = swatch.dataset.optionId;
        const optionValueId = swatch.dataset.optionValueId;
        const params = new URLSearchParams();

        params.append('product_id', productId);
        params.append(`attribute[${optionId}]`, optionValueId);

        utils.api.productAttributes.optionChange(productId, params.toString(), (err, response) => {
            const image = response?.data?.image;

            if (err || !image) {
                return;
            }

            this.setActiveSwatch(container, swatch);
            this.applyCardImage(container, image);
        });
    }

    applyCardImage(container, image) {
        const cardImage = container.closest('.card, .listItem')?.querySelector(SELECTORS.image);

        if (!cardImage || !image?.data) {
            return;
        }

        const imageSize = container.dataset.imageSize || this.context.productSize;
        const src = utils.tools.imageSrcset.getSrcset(image.data, imageSize ? { '1x': imageSize } : undefined);
        const srcset = utils.tools.imageSrcset.getSrcset(image.data);

        cardImage.setAttribute('src', src);
        cardImage.setAttribute('srcset', srcset);
        cardImage.setAttribute('data-srcset', srcset);

        if (cardImage.hasAttribute('data-src')) {
            cardImage.setAttribute('data-src', src);
        }

        if (image.alt) {
            cardImage.setAttribute('alt', image.alt);
            cardImage.setAttribute('title', image.alt);
        }
    }
}
