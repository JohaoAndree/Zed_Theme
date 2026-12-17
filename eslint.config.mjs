/** Configuracion de ESLint y fronteras arquitectonicas por capa del generador. */
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

const NODE_BUILTIN_MODULES = [
  'fs',
  'path',
  'child_process',
  'os',
  'http',
  'https',
  'url',
];

const NODE_BUILTIN_SUBPATH_PATTERNS = NODE_BUILTIN_MODULES.map((name) => `${name}/*`);

/** Configuracion flat exportada de ESLint para TypeScript y aislamiento de capas. */
export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'demo/**'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.strict,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    files: ['src/palette/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: NODE_BUILTIN_MODULES.map((name) => ({
            name,
            message: 'src/palette/ no puede importar modulos de Node.js.',
          })),
          patterns: [
            {
              group: ['node:*', ...NODE_BUILTIN_SUBPATH_PATTERNS],
              message: 'src/palette/ no puede importar modulos de Node.js.',
            },
            {
              group: ['../theme/*', '../cli/*'],
              message: 'src/palette/ no puede depender de src/theme/ ni src/cli/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/theme/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: NODE_BUILTIN_MODULES.map((name) => ({
            name,
            message: 'src/theme/ debe mantenerse puro sin modulos de Node.js.',
          })),
          patterns: [
            {
              group: ['node:*', ...NODE_BUILTIN_SUBPATH_PATTERNS],
              message: 'src/theme/ debe mantenerse puro sin modulos de Node.js.',
            },
            {
              group: ['../cli/*'],
              message: 'src/theme/ no puede depender de src/cli/.',
            },
          ],
        },
      ],
    },
  },
);
