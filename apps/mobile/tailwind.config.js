/**
 * The app owns no tokens. Everything comes from the design system package, which is the single
 * place a colour, a size or a radius is decided.
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  presets: [require('@complete-athlete/ui/tailwind.preset')],
};
