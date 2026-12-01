'use strict';

// Accepts files dragged from the file manager anywhere in the window. Exposed as
// McFileDrop.
(function initFileDrop(globalObject) {
    const { element } = globalObject.McUI;

    /**
     * @param {object} options
     * @param {() => boolean} options.isActive - whether files are currently accepted
     * @param {(files: File[]) => void} options.onFiles
     * @returns {void}
     */
    function install({ isActive, onFiles }) {
        // Must not receive pointer events (see styles.css), or it would end the drag.
        const overlay = element('div', {
            class: 'drop-overlay',
            text: 'Drop your files to import them',
            attrs: { 'aria-hidden': 'true' },
        });
        overlay.hidden = true;
        globalObject.document.body.append(overlay);

        /**
         * @param {DragEvent} event
         * @returns {boolean} whether files can be dropped now
         */
        const prepare = (event) => {
            if (!event.dataTransfer?.types.includes('Files')) {
                return false;
            }
            // Without this, the browser would open the file or put its path in a text field.
            event.preventDefault();
            return isActive();
        };
        const showOverlay = (event) => {
            const canDrop = prepare(event);
            overlay.hidden = !canDrop;
            if (event.defaultPrevented) {
                event.dataTransfer.dropEffect = canDrop ? 'copy' : 'none';
            }
        };
        globalObject.addEventListener('dragenter', showOverlay);
        globalObject.addEventListener('dragover', showOverlay);
        globalObject.addEventListener('dragleave', (event) => {
            // No related target: the pointer has left the window.
            if (!event.relatedTarget) {
                overlay.hidden = true;
            }
        });
        globalObject.addEventListener('drop', (event) => {
            overlay.hidden = true;
            if (prepare(event)) {
                onFiles([...event.dataTransfer.files]);
            }
        });
    }

    globalObject.McFileDrop = { install };
})(globalThis);
