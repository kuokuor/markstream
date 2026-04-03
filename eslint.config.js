import pluginVue from 'eslint-plugin-vue'
import typescriptEslint from '@typescript-eslint/eslint-plugin'
import typescriptParser from '@typescript-eslint/parser'
import prettierPlugin from 'eslint-plugin-prettier'
import vueEslintParser from 'vue-eslint-parser'

export default [
  {
    files: ['**/*.ts', '**/*.js'],
    ignores: ['node_modules/', 'dist/', 'dist-ssr/', '*.local', '.vscode/', '.idea/'],
    languageOptions: {
      ecmaVersion: 'latest',
      parser: typescriptParser,
      parserOptions: {
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': typescriptEslint,
      prettier: prettierPlugin,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-unused-vars': 'warn',
      'no-console': 'warn',
      'prettier/prettier': 'error',
    },
  },
  {
    files: ['**/*.vue'],
    ignores: ['node_modules/', 'dist/', 'dist-ssr/', '*.local', '.vscode/', '.idea/'],
    languageOptions: {
      ecmaVersion: 'latest',
      parser: vueEslintParser,
      parserOptions: {
        parser: typescriptParser,
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        defineProps: 'readonly',
        defineEmits: 'readonly',
        defineExpose: 'readonly',
        withDefaults: 'readonly',
      },
    },
    plugins: {
      vue: pluginVue,
      prettier: prettierPlugin,
    },
    rules: {
      'vue/multi-word-component-names': 'off',
      'vue/no-unused-vars': 'warn',
      'prettier/prettier': 'error',
    },
  },
]
