import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { Button } from './button';
import { Text } from './text';

const meta = {
  title: 'Komponente/Dugme',
  component: Button,
  args: { label: 'Počni trening', variant: 'primary', size: 'lg', fullWidth: true },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'outline', 'ghost', 'danger'] },
    size: { control: 'select', options: ['lg', 'md', 'sm'] },
    icon: { control: 'text' },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = { args: { icon: 'arrow-right' } };

export const Varijante: Story = {
  render: () => (
    <View className="gap-3">
      <Button label="Počni trening" icon="arrow-right" />
      <Button label="Nastavi kako jeste" variant="secondary" />
      <Button label="Vidi detalje" variant="outline" />
      <Button label="Preskoči" variant="ghost" />
      <Button label="Prekini sesiju" variant="danger" />
    </View>
  ),
};

export const Veličine: Story = {
  render: () => (
    <View className="gap-3">
      <Button label="56 pt — glavna radnja" size="lg" icon="arrow-right" />
      <Button label="48 pt — u kartici" size="md" />
      <Button label="36 pt — uz red" size="sm" fullWidth={false} />
    </View>
  ),
};

export const Stanja: Story = {
  render: () => (
    <View className="gap-3">
      <Button label="Spremno" icon="arrow-right" />
      <Button label="Šalje se" loading />
      <Button label="Nedostupno" disabled />
    </View>
  ),
};

/** Dva akcenta na jednom ekranu znače da nijedan nije glavni — zato ovako ne. */
export const JedanAkcent: Story = {
  render: () => (
    <View className="gap-6">
      <View className="gap-2">
        <Text variant="caption">Tako treba</Text>
        <Button label="Počni trening" icon="arrow-right" />
        <Button label="Vidi nedelju" variant="secondary" />
      </View>
      <View className="gap-2">
        <Text variant="caption">Tako ne</Text>
        <Button label="Počni trening" icon="arrow-right" />
        <Button label="Vidi nedelju" icon="calendar" />
      </View>
    </View>
  ),
};
