import type { Preview } from '@storybook/react';
import { View } from 'react-native';
import '../fonts.css';
import '../global.css';
import './storybook.css';

/**
 * Two globals, because they are the two ways this design system can be wrong: a colour that only
 * works on one ground, and a Serbian string that fits in English and overflows in Serbian.
 */
const preview: Preview = {
  parameters: {
    controls: { expanded: true },
    options: {
      storySort: {
        order: ['Temelji', ['Boje', 'Tipografija', 'Razmaci'], 'Komponente', 'Obrasci'],
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Tema',
      defaultValue: 'dark',
      toolbar: {
        title: 'Tema',
        icon: 'circlehollow',
        items: [
          { value: 'dark', title: 'Tamna' },
          { value: 'light', title: 'Svetla' },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const dark = context.globals.theme !== 'light';
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', dark);
      }
      return (
        <View className="bg-bg flex-1 p-gutter" style={{ minHeight: '100%' }}>
          <Story />
        </View>
      );
    },
  ],
};

export default preview;
