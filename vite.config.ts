import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const CUSTOMER_APP_PACKAGE = 'com.goldenlinepro.app';

/**
 * Injects ANDROID_SHA256_FINGERPRINTS into the built assetlinks.json when set.
 */
function androidAssetLinksPlugin(): Plugin {
  return {
    name: 'android-assetlinks-env',
    closeBundle() {
      const rawFingerprints = process.env.ANDROID_SHA256_FINGERPRINTS?.trim();
      if (!rawFingerprints) return;

      const fingerprints = rawFingerprints
        .split(/[\s,]+/)
        .map((fp) => fp.trim())
        .filter(Boolean);
      if (fingerprints.length === 0) return;

      const assetLinksPath = path.resolve(__dirname, 'dist/.well-known/assetlinks.json');
      if (!fs.existsSync(assetLinksPath)) return;

      const parsed = JSON.parse(fs.readFileSync(assetLinksPath, 'utf-8')) as Array<{
        target?: {package_name?: string; sha256_cert_fingerprints?: string[]};
      }>;

      const updated = parsed.map((entry) => {
        if (entry.target?.package_name === CUSTOMER_APP_PACKAGE) {
          return {
            ...entry,
            target: {
              ...entry.target,
              sha256_cert_fingerprints: fingerprints,
            },
          };
        }
        return entry;
      });

      fs.writeFileSync(assetLinksPath, `${JSON.stringify(updated, null, 2)}\n`, 'utf-8');
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), androidAssetLinksPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is controlled via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
