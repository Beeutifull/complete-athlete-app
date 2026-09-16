import path from 'node:path';
import type { StorybookConfig } from '@storybook/react-native-web-vite';

// Storybook runs with this package as the working directory; `__dirname` does not exist in ESM.
const workspace = path.resolve(process.cwd(), '../..');
const mod = (name: string) => path.resolve(workspace, 'node_modules', name);

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: [],
  framework: {
    name: '@storybook/react-native-web-vite',
    options: {
      // NativeWind's runtime is what turns `className` into styles on web as well as native.
      pluginReactOptions: { jsxImportSource: 'nativewind' },
    },
  },
  viteFinal: (cfg) => {
    cfg.resolve ??= {};
    // Absolute paths: esbuild's dependency optimizer resolves from each package's own directory,
    // and a bare specifier there points at nothing.
    cfg.resolve.alias = {
      ...(cfg.resolve.alias as Record<string, string>),
      'react-native': mod('react-native-web'),
      react: mod('react'),
      'react-dom': mod('react-dom'),
      nativewind: mod('nativewind'),
    };
    cfg.optimizeDeps ??= {};
    cfg.optimizeDeps.exclude = [
      ...(cfg.optimizeDeps.exclude ?? []),
      'nativewind',
      'react-native-css-interop',
      '@expo/vector-icons',
    ];
    return cfg;
  },
};

export default config;
