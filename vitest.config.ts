import { defineConfig } from 'vitest/config';

/** Configuracion base de Vitest para pruebas unitarias e integracion del tema. */
export default defineConfig({
  test: {
    passWithNoTests: false,
    fileParallelism: false,
    include: ['tests/**/*.test.ts'],
  },
});
