/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                'bg-primary': 'var(--bg-primary)',
                'bg-secondary': 'var(--bg-secondary)',
                'bg-card': 'var(--bg-card)',
                'bg-card-hover': 'var(--bg-card-hover)',
                'bg-input': 'var(--bg-input)',
                'accent': 'var(--accent)',
                'accent-hover': 'var(--accent-hover)',
                'accent-muted': 'var(--accent-muted)',
                'text-primary': 'var(--text-primary)',
                'text-secondary': 'var(--text-secondary)',
                'text-muted': 'var(--text-muted)',
                'border': 'var(--border)',
                'border-focus': 'var(--border-focus)',
                'danger': 'var(--danger)',
                'danger-hover': 'var(--danger-hover)',
                'success': 'var(--success)',
                'warning': 'var(--warning)',
                'priority-low': 'var(--priority-low)',
                'priority-medium': 'var(--priority-medium)',
                'priority-high': 'var(--priority-high)',
                'glass-bg': 'var(--glass-bg)',
                'glass-border': 'var(--glass-border)',
            },
            boxShadow: {
                'glass': '0 4px 24px var(--shadow-color)',
                'glass-hover': '0 8px 32px var(--shadow-color)',
                'glass-modal': '0 25px 50px var(--shadow-color)',
            }
        },
    },
    plugins: [],
}
