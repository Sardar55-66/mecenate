const { defineConfig, globalIgnores } = require('eslint/config');
const expoFlat = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  globalIgnores(['**/node_modules/**', '.expo/**', 'dist/**', '**/.cursor/**']),
  ...expoFlat,
  eslintPluginPrettierRecommended,
]);
