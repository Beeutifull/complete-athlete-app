import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { Skeleton, SkeletonRow } from './skeleton';
import { Text } from './text';

const meta = {
  title: 'Komponente/Skelet',
  component: Skeleton,
  args: { height: 16 },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {};

/** Skelet je pošten samo ako liči na ono što stiže. */
export const Dnevnik: Story = {
  render: () => (
    <View className="gap-3">
      <View className="gap-2">
        <Skeleton height={11} width="30%" />
        <Skeleton height={32} width="60%" rounded="control" />
      </View>
      <View className="gap-2">
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </View>
      <Text variant="bodySm">
        Bez treperenja: ekran se otvara između serija, a površina koja se mrda deluje kao da se
        nešto dešava.
      </Text>
    </View>
  ),
};
