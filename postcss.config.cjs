// Enables `@custom-media` tokens (see src/styles/breakpoints.css) so components
// can write `@media (--bp-tablet)` instead of repeating raw widths.
const path = require("path")

module.exports = {
  plugins: [
    require("@csstools/postcss-global-data")({
      files: [path.resolve(__dirname, "src/styles/breakpoints.css")],
    }),
    require("postcss-custom-media")(),
  ],
}
