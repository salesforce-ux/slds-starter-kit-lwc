// Route both icon template imports and LBC's internal entry to bundles to avoid package HTML parse errors.

import path from 'path';

const projectRoot = path.resolve('./');
const srcLightning = path.join(projectRoot, 'src/build/lightning-icon/shims');

const ICON_TEMPLATE_DIR_NAMES = [
  'iconSvgTemplatesStandard',
  'iconSvgTemplatesStandardRtl',
  'iconSvgTemplatesUtility',
  'iconSvgTemplatesUtilityRtl',
  'iconSvgTemplatesDoctype',
  'iconSvgTemplatesDoctypeRtl',
  'iconSvgTemplatesAction',
  'iconSvgTemplatesActionRtl',
  'iconSvgTemplatesCustom',
  'iconSvgTemplatesCustomRtl',
  'iconSvgTemplates',
  'iconSvgTemplatesRtl',
];

export function getIconTemplateExcludeDirs(lbcRoot) {
  return ICON_TEMPLATE_DIR_NAMES.map((dir) => path.join(lbcRoot, 'src', 'lightning', dir));
}

export const iconTemplateAliases = {
  'lightning/iconSvgTemplatesUtility': path.join(srcLightning, 'iconSvgTemplatesUtility/iconSvgTemplatesUtility.js'),
  'lightning/iconSvgTemplatesStandard': path.join(srcLightning, 'iconSvgTemplatesStandard/iconSvgTemplatesStandard.js'),
  'lightning/iconSvgTemplatesDoctype': path.join(srcLightning, 'iconSvgTemplatesDoctype/iconSvgTemplatesDoctype.js'),
  'lightning/iconSvgTemplatesAction': path.join(srcLightning, 'iconSvgTemplatesAction/iconSvgTemplatesAction.js'),
  'lightning/iconSvgTemplatesStandardRtl': path.join(srcLightning, 'iconSvgTemplatesStandard/iconSvgTemplatesStandard.js'),
  'lightning/iconSvgTemplatesUtilityRtl': path.join(srcLightning, 'iconSvgTemplatesUtility/iconSvgTemplatesUtility.js'),
  'lightning/iconSvgTemplatesDoctypeRtl': path.join(srcLightning, 'iconSvgTemplatesDoctype/iconSvgTemplatesDoctype.js'),
  'lightning/iconSvgTemplatesActionRtl': path.join(srcLightning, 'iconSvgTemplatesAction/iconSvgTemplatesAction.js'),
  'lightning/iconSvgTemplatesCustom': path.join(srcLightning, 'iconSvgTemplatesStandard/iconSvgTemplatesStandard.js'),
  'lightning/iconSvgTemplatesCustomRtl': path.join(srcLightning, 'iconSvgTemplatesStandard/iconSvgTemplatesStandard.js'),
  'lightning/iconSvgTemplates': path.join(srcLightning, 'iconSvgTemplatesStandard/iconSvgTemplatesStandard.js'),
  'lightning/iconSvgTemplatesRtl': path.join(srcLightning, 'iconSvgTemplatesStandard/iconSvgTemplatesStandard.js'),
};

const BUNDLE_BY_IMPORTER_KEY = [
  ['iconSvgTemplatesStandard', path.join(srcLightning, 'iconSvgTemplatesStandard/iconSvgTemplatesStandard.js')],
  ['iconSvgTemplatesUtility', path.join(srcLightning, 'iconSvgTemplatesUtility/iconSvgTemplatesUtility.js')],
  ['iconSvgTemplatesDoctype', path.join(srcLightning, 'iconSvgTemplatesDoctype/iconSvgTemplatesDoctype.js')],
  ['iconSvgTemplatesAction', path.join(srcLightning, 'iconSvgTemplatesAction/iconSvgTemplatesAction.js')],
];

export function resolveIconTemplatesPlugin(lbcRoot) {
  const sourcePrefix = lbcRoot.replaceAll('\\', '/') + '/';
  const defaultBundle = iconTemplateAliases['lightning/iconSvgTemplatesStandard'];
  return {
    name: 'resolve-icon-templates',
    enforce: 'pre',
    resolveId(id, importer) {
      const resolved = iconTemplateAliases[id];
      if (resolved) return resolved;
      if (importer && id === './buildTemplates/templates' && importer.replaceAll('\\', '/').startsWith(sourcePrefix)) {
        for (const [key, bundlePath] of BUNDLE_BY_IMPORTER_KEY) {
          if (importer.includes(key)) return bundlePath;
        }
        return defaultBundle;
      }
      return null;
    },
  };
}
