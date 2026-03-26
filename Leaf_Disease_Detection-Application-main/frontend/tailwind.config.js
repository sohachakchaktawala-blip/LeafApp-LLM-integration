/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: "var(--color-primary)",
                    light: "var(--color-primary-light)",
                    dark: "var(--color-primary-dark)",
                },
                accent: "var(--color-accent)",
                background: "var(--color-background)",
                surface: "var(--color-surface)",
                text: {
                    main: "var(--color-text-main)",
                    muted: "var(--color-text-muted)",
                },
                success: "var(--color-success)",
                error: "var(--color-error)",
                warning: "var(--color-warning)",
                info: "var(--color-info)",
            }
        },
    },
    plugins: [],
}
