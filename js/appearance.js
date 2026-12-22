(() => {
    const storageKey = 'appearance';
    const root = document.documentElement;
    const colorScheme = document.querySelector('meta[name="color-scheme"]');
    const systemAppearance = window.matchMedia('(prefers-color-scheme: dark)');
    let manualAppearance = null;

    function readAppearance() {
        try {
            const saved = sessionStorage.getItem(storageKey);
            return saved === 'light' || saved === 'dark' ? saved : null;
        } catch {
            // Keep the current appearance when storage is unavailable.
            return manualAppearance;
        }
    }

    function applyAppearance() {
        if (manualAppearance === null) {
            root.removeAttribute('data-appearance');
        } else {
            root.dataset.appearance = manualAppearance;
        }

        // Explicitly preserve the chosen scheme in browsers with automatic recolouring.
        colorScheme.content = manualAppearance === null ? 'light dark' : `${manualAppearance} only`;
    }

    // Apply a saved preference before the stylesheet is loaded.
    manualAppearance = readAppearance();
    applyAppearance();

    try {
        // Remove preferences saved indefinitely by the previous selector.
        localStorage.removeItem(storageKey);
    } catch {
        // The legacy preference is unused even if it cannot be removed.
    }

    document.addEventListener('DOMContentLoaded', () => {
        const control = document.querySelector('.appearance-control');
        const options = control.querySelectorAll('input[name="appearance"]');

        function updateAppearance() {
            applyAppearance();
            const appearance = manualAppearance ?? (systemAppearance.matches ? 'dark' : 'light');

            options.forEach(option => {
                option.checked = option.value === appearance;
            });
        }

        function syncAppearance() {
            manualAppearance = readAppearance();
            updateAppearance();
        }

        function selectAppearance(event) {
            const option = event.target;

            if (!option.matches('input[name="appearance"]:checked') || option.value === manualAppearance) {
                return;
            }

            manualAppearance = option.value;
            updateAppearance();

            try {
                sessionStorage.setItem(storageKey, manualAppearance);
            } catch {
                // Appearance can still be changed for the current page.
            }
        }

        // Activating the currently selected system appearance also sets an override.
        control.addEventListener('click', selectAppearance);
        control.addEventListener('change', selectAppearance);
        control.addEventListener('keydown', event => {
            if (event.key === ' ') {
                selectAppearance(event);
            }
        });

        // Reconcile pages restored from the browser's history cache.
        window.addEventListener('pageshow', syncAppearance);
        systemAppearance.addEventListener('change', () => {
            if (manualAppearance === null) {
                updateAppearance();
            }
        });

        syncAppearance();
        control.hidden = false;
    });
})();
