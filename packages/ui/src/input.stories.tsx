import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { Input } from './input';

const meta = {
  title: 'Komponente/Polje',
  component: Input,
  args: { label: 'Email adresa', placeholder: 'ime@primer.com', icon: 'mail' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {};

export const Stanja: Story = {
  render: () => (
    <View className="gap-5">
      <Input label="Email adresa" icon="mail" placeholder="ime@primer.com" />
      <Input label="Email adresa" icon="mail" defaultValue="nemanja@primer.com" />
      <Input label="Lozinka" icon="password" secure defaultValue="lozinka-koja-valja" />
      <Input
        label="Potvrdi lozinku"
        icon="password"
        secure
        defaultValue="lozinka"
        error="Lozinke se ne poklapaju."
      />
      <Input
        label="Vremenska zona"
        icon="timezone"
        defaultValue="Europe/Belgrade"
        editable={false}
      />
      <Input
        label="Jutarnja težina"
        icon="strength"
        unit="kg"
        keyboardType="decimal-pad"
        defaultValue="99,8"
        hint="Ujutru, posle toaleta, pre doručka."
      />
    </View>
  ),
};
