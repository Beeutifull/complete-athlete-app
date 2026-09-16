import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { Gate } from './gate';

const meta = {
  title: 'Komponente/Kapija',
  component: Gate,
  args: { title: 'Skok', open: false, reason: 'Nedostaje procena fizioterapeuta.' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Gate>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Zakljucana: Story = {
  args: {
    title: 'Skok',
    open: false,
    reason: 'Nedostaje: LSI kvadriceps ≥ 90%, saglasnost stručnjaka.',
    criteria: [
      { label: 'Zone 2 nedeljno', value: '150 / 150 min', met: true },
      { label: 'LSI kvadriceps', value: 'nije izmereno', met: false },
      { label: 'Saglasnost — skok', value: 'nema', met: false },
      { label: 'Nedelja plana', value: '4 / 8', met: false },
    ],
    unlocks: 'skokovi i doskoci',
  },
};

export const Otvorena: Story = {
  args: {
    title: 'Trčanje',
    open: true,
    reason: 'Svi uslovi ispunjeni. Saglasnost — trčanje: samopotvrda (16. 9. 2026).',
    criteria: [
      { label: 'Zone 2 nedeljno', value: '165 / 150 min', met: true },
      { label: 'Bez bola 14 dana', value: 'da', met: true },
      { label: 'Saglasnost — trčanje', value: 'samopotvrda', met: true },
    ],
    unlocks: 'lagano trčanje',
  },
};

/** Kapija nije pad. Razlog je uvek merenje, a samopotvrda se kaže naglas (ADR 0013). */
export const Obe: Story = {
  render: () => (
    <View className="gap-3">
      <Gate
        title="Trčanje"
        open
        reason="Svi uslovi ispunjeni. Saglasnost — trčanje: samopotvrda (16. 9. 2026)."
        unlocks="lagano trčanje"
      />
      <Gate
        title="Skok"
        open={false}
        reason="Nedostaje: LSI kvadriceps ≥ 90%, saglasnost stručnjaka."
        unlocks="skokovi i doskoci"
      />
    </View>
  ),
};
