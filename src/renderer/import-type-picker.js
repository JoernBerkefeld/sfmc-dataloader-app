'use strict';

// The four import types as picture cards, so every option is visible without
// opening a menu. Native radio buttons keep keyboard and screen-reader support.
// Exposed as McImportTypePicker.
(function initImportTypePicker(globalObject) {
    const { element } = globalObject.McUI;

    const TYPES = [
        {
            value: 'singleDe',
            image: 'import-latest-export.svg',
            title: 'Latest export → one Business Unit',
            text: 'Choose Data Extensions. Their latest exported files in your project folder are imported.',
        },
        {
            value: 'singleFile',
            image: 'import-files-one-bu.svg',
            title: 'Your files → one Business Unit',
            text: 'Choose or drop files. Each file name must match the External Key of its Data Extension.',
        },
        {
            value: 'crossApi',
            image: 'import-copy-between-bus.svg',
            title: 'One Business Unit → several Business Units',
            text: 'Copy Data Extension rows directly from one Business Unit to others. You do not need any files.',
        },
        {
            value: 'crossFile',
            image: 'import-files-several-bus.svg',
            title: 'Your files → several Business Units',
            text: 'Choose or drop files to import them into every Business Unit you select.',
        },
    ];

    class McImportTypePicker {
        /**
         * Picture, title and explanation of one type, also used by the drop dialog.
         *
         * @param {string} value
         * @returns {HTMLElement}
         */
        static createContent(value) {
            const type = TYPES.find((candidate) => candidate.value === value);
            const content = element('span', { class: 'type-card-content' });
            content.append(
                element('img', {
                    class: 'type-card-image',
                    // The text next to the picture already says the same.
                    attrs: { src: 'images/' + type.image, alt: '', draggable: 'false' },
                }),
                element('span', { class: 'type-card-title', text: type.title }),
                element('span', { class: 'type-card-text muted', text: type.text }),
            );
            return content;
        }

        #inputs = new Map();
        #listeners = new Set();
        #value;
        #root;

        /**
         * @param {string} value - initially selected type
         */
        constructor(value) {
            this.#root = element('fieldset', { class: 'type-picker' });
            this.#root.append(element('legend', { class: 'field-label', text: 'Import type' }));
            const grid = element('div', { class: 'type-grid' });
            for (const type of TYPES) {
                const input = /** @type {HTMLInputElement} */ (element('input'));
                input.type = 'radio';
                input.name = 'import-type';
                input.value = type.value;
                input.addEventListener('change', () => {
                    if (input.checked) {
                        this.value = type.value;
                    }
                });
                this.#inputs.set(type.value, input);
                const card = element('label', { class: 'type-card' });
                card.append(input, McImportTypePicker.createContent(type.value));
                grid.append(card);
            }
            this.#root.append(grid);
            this.value = value;
        }

        /**
         * @returns {HTMLElement}
         */
        get element() {
            return this.#root;
        }

        /**
         * @returns {string}
         */
        get value() {
            return this.#value;
        }

        /**
         * Selects a type and notifies listeners when it differs from the current one.
         */
        set value(value) {
            for (const [key, input] of this.#inputs) {
                input.checked = key === value;
            }
            if (this.#value === value) {
                return;
            }
            this.#value = value;
            for (const listener of this.#listeners) {
                listener();
            }
        }

        /**
         * @param {() => void} listener
         * @returns {void}
         */
        onChange(listener) {
            this.#listeners.add(listener);
        }
    }

    globalObject.McImportTypePicker = McImportTypePicker;
})(globalThis);
