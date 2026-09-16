/** Storybook and the package itself scan only this package's sources. */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}', './.storybook/**/*.{ts,tsx}'],
  presets: [require('./tailwind.preset.js')],
};
