import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'node:url';
import lwc from 'vite-plugin-lwc';
import {
  resolveIconTemplatesPlugin,
  getIconTemplateExcludeDirs,
  iconTemplateAliases,
} from './vite-plugins/icon-templates.js';

// Optional; registered only when present.
const INTERNAL_MODULES_DIR = path.resolve('./src/internal/modules');
const internalModuleDirs = fs.existsSync(INTERNAL_MODULES_DIR)
  ? [{ dir: INTERNAL_MODULES_DIR }]
  : [];

const internalConfigPath = path.resolve('./src/internal/vite.config.js');
const internalConfig = fs.existsSync(internalConfigPath)
  ? await import(pathToFileURL(internalConfigPath).href)
  : null;
const lbcRoot = internalConfig?.lbcRoot ?? path.resolve('./node_modules/lightning-base-components');
const knownLbcTemplateDiagnostics = /@lwc\/rollup-plugin: LWC(?:1057|1137|1145|1149):/;

function isLbcSource(value) {
  const source = String(value).replaceAll('\\', '/');
  return source.includes(lbcRoot.replaceAll('\\', '/') + '/');
}

function isKnownLbcTemplateWarning(message, ...sources) {
  return knownLbcTemplateDiagnostics.test(message) && [message, ...sources].some(isLbcSource);
}

function suppressLbcLwcLoggerNoisePlugin() {
  return {
    name: 'suppress-lbc-lwc-logger-noise',
    configResolved(config) {
      const { logger } = config;
      const origWarn = logger.warn.bind(logger);
      logger.warn = (msg, options) => {
        if (isKnownLbcTemplateWarning(msg)) return;
        origWarn(msg, options);
      };
      const origWarnOnce = logger.warnOnce.bind(logger);
      logger.warnOnce = (msg, options) => {
        if (isKnownLbcTemplateWarning(msg)) return;
        origWarnOnce(msg, options);
      };
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [
    suppressLbcLwcLoggerNoisePlugin(),
    resolveIconTemplatesPlugin(lbcRoot),
    ...(internalConfig?.plugins ?? []),
    lwc({
      modules: [
        {
          dir: path.resolve('./src/modules'),
        },
        ...internalModuleDirs,
        {
          name: '@salesforce/gate/bc.260.enableComboboxElementInternals',
          path: path.resolve('./src/build/shim/gateComboboxElementInternalsClosed.js'),
        },
        { npm: lbcRoot },
      ],
      ...internalConfig?.compilerOptions,
      disableSyntheticShadowSupport: false,
      enableDynamicComponents: true,
      exclude: [
        path.resolve('./index.html'),
        /loading\.css/,
        path.resolve('./src/build/generated'),
        // Global SLDS from node_modules (new URL in slds-loader.js) must not pass through LWC:
        // LWC rejects :root in this pipeline when synthetic shadow is enabled.
        /(salesforce-lightning-design-system\.min\.css|slds2\.cosmos\.css)(\?.*)?$/,
        // Global styles loaded via new URL() pattern must also bypass LWC plugin
        /\/styles\/global\.css(\?.*)?$/,
        ...getIconTemplateExcludeDirs(lbcRoot),
      ],
    }),
  ],
  build: {
    rollupOptions: {
      onwarn(warning, defaultHandler) {
        if (isKnownLbcTemplateWarning(warning.message, warning.loc?.file, warning.id)) return;
        defaultHandler(warning);
      },
    },
  },
  appType: 'spa',
  server: {
    port: 3000,
    open: false,
  },
  optimizeDeps: {
    exclude: ['lightning/modal', 'lightning/toast', 'lightning/toastContainer', 'lightning/showToastEvent', 'lightning/primitiveOverlay', 'lightning/overlayUtils', 'lightning/modalBase', 'lightning/utilsPrivate'],
  },
  resolve: {
    alias: {
      '@salesforce-ux/design-system': path.resolve('./node_modules/@salesforce-ux/design-system'),
      '@salesforce-ux/design-system-2': path.resolve('./node_modules/@salesforce-ux/design-system-2'),
      ...iconTemplateAliases,
    },
  },
});
