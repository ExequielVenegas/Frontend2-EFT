import { defineConfig } from 'cypress';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export default defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:5179',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    setupNodeEvents(on, config) { require('@cypress/code-coverage/task')(on, config); return config; },
  },
  viewportWidth: 1280,
  viewportHeight: 900,
  defaultCommandTimeout: 12000,
  video: false,
  screenshotOnRunFailure: true,
});
