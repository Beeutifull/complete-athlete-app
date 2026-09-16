import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from './button';
import { OptionRow } from './option-row';
import { Sheet } from './sheet';
import { Text } from './text';

const meta = {
  title: 'Komponente/Donja ploča',
  component: Sheet,
  args: { open: true, onClose: () => {}, title: 'Kako se oseća koleno?' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Odgovor na pitanje o bolu — jedan dodir i traka sa „Danas" nestaje. */
export const PitanjeOBolu: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    const [v, setV] = useState('BETTER');
    return (
      <View className="flex-1">
        <Button label="Otvori" onPress={() => setOpen(true)} />
        <Sheet open={open} onClose={() => setOpen(false)} title="Koleno levo — od utorka">
          <View className="gap-2">
            {[
              { id: 'GONE', label: 'Prošao' },
              { id: 'BETTER', label: 'Slabiji' },
              { id: 'SAME', label: 'Isti' },
              { id: 'WORSE', label: 'Gori' },
            ].map((o) => (
              <OptionRow
                key={o.id}
                label={o.label}
                selected={v === o.id}
                onPress={() => setV(o.id)}
              />
            ))}
            <View className="mt-2">
              <Button label="Odgovori" icon="forward" onPress={() => setOpen(false)} />
            </View>
          </View>
        </Sheet>
      </View>
    );
  },
};

/** Crvena zastavica se ne zatvara dodirom pored — mora da se pročita. */
export const MoraSeOdgovoriti: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    return (
      <View className="flex-1">
        <Button label="Otvori" onPress={() => setOpen(true)} />
        <Sheet
          open={open}
          onClose={() => setOpen(false)}
          title="Crvena zastavica — koleno levo"
          dismissible={false}
        >
          <View className="gap-4">
            <Text variant="body">
              Danas nema vežbi za noge. Gornji deo i bicikl mogu ako su bez bola.
            </Text>
            <Text variant="bodySm">
              Preporučujemo pregled kod fizioterapeuta ili ortopeda. Aplikacija ne procenjuje uzrok
              bola.
            </Text>
            <Button label="Razumem" onPress={() => setOpen(false)} />
          </View>
        </Sheet>
      </View>
    );
  },
};
