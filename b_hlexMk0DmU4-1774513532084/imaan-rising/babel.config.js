/**
 * Babel configuration for ImaanRising
 * 
 * This configures:
 * - Expo preset for React Native
 * - NativeWind for Tailwind CSS support
 * - Reanimated plugin for smooth animations
 * - Module resolver for clean imports using @ aliases
 */
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
    plugins: [
      // Module resolver for path aliases - makes imports cleaner
      // Example: import { Button } from '@/components/ui' instead of '../../components/ui'
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './',
            '@/components': './src/components',
            '@/screens': './src/screens',
            '@/hooks': './src/hooks',
            '@/services': './src/services',
            '@/stores': './src/stores',
            '@/utils': './src/utils',
            '@/types': './src/types',
            '@/constants': './src/constants',
            '@/i18n': './src/i18n',
            '@/assets': './assets',
          },
        },
      ],
      // Reanimated MUST be last
      'react-native-reanimated/plugin',
    ],
  };
};
