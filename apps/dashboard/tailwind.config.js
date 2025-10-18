// const { createGlobPatternsForDependencies } = require('@nx/angular/tailwind');
// const { join } = require('path');

// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: [
//     join(__dirname, 'src/**/!(*.stories|*.spec).{ts,html}'),
//     ...createGlobPatternsForDependencies(__dirname),
//   ],
//   theme: {
//     extend: {},
//   },
//   plugins: [],
// };


// apps/dashboard/tailwind.config.js
module.exports = {
  content: [
    "./apps/dashboard/src/**/*.{html,ts,css,scss}"
  ],
  darkMode: 'class', // enable class-based dark mode
  theme: {
    extend: {},
  },
  plugins: [],
};
