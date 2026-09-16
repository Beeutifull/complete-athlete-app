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
      // NativeWind's jsx runtime re-exports react-native-css-interop through a dynamic require,
      // which Vite cannot follow. Pointing straight at the file it wants skips that hop.
      'nativewind/jsx-dev-runtime': mod('react-native-css-interop/dist/runtime/jsx-dev-runtime.js'),
      'nativewind/jsx-runtime': mod('react-native-css-interop/dist/runtime/jsx-runtime.js'),
      'react-native-css-interop/jsx-dev-runtime': mod(
        'react-native-css-interop/dist/runtime/jsx-dev-runtime.js',
      ),
      'react-native-css-interop/jsx-runtime': mod(
        'react-native-css-interop/dist/runtime/jsx-runtime.js',
      ),
      'react-native': mod('react-native-web'),
      react: mod('react'),
      'react-dom': mod('react-dom'),
      nativewind: mod('nativewind'),
    };
    cfg.optimizeDeps ??= {};
    // Pre-bundle these: NativeWind's runtime is CommonJS with dynamic requires, and Lucide ships
    // hundreds of small modules that would otherwise be requested one by one.
    cfg.optimizeDeps.include = [
      ...(cfg.optimizeDeps.include ?? []),
      'lucide-react-native',
      'react-native-svg',
    ];
    return cfg;
  },
};

export default config;
