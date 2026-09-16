import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { View } from 'react-native';
import { OptionRow } from './option-row';

const meta = {
  title: 'Komponente/Red izbora',
  component: OptionRow,
  args: { label: 'Nelagodnost', mode: 'single' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof OptionRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = { args: { selected: true, icon: 'activity' } };

/** Vrste bola iz dokumenta 09 — jedan izbor, ceo red je meta. */
export const JedanIzbor: Story = {
  render: function Render() {
    const [v, setV] = useState('NELAGODNOST');
    const opts = [
      { id: 'NORMALAN_NAPOR', label: 'Normalan napor', icon: 'activity' as const },
      { id: 'DOMS', label: 'Upala mišića (DOMS)', icon: 'thermometer' as const },
      { id: 'NELAGODNOST', label: 'Nelagodnost', icon: 'alert-circle' as const },
      { id: 'BOL_U_ZGLOBU', label: 'Bol u zglobu', icon: 'crosshair' as const },
      { id: 'OSTAR_ILI_NEOBICAN', label: 'Oštar ili neobičan', icon: 'zap' as const },
    ];
    return (
      <View className="gap-2">
        {opts.map((o) => (
          <OptionRow
            key={o.id}
            label={o.label}
            icon={o.icon}
            selected={v === o.id}
            onPress={() => setV(o.id)}
          />
        ))}
      </View>
    );
  },
};

/** Oprema sale — više izbora, pa kvačica umesto tačke. */
export const ViseIzbora: Story = {
  render: function Render() {
    const [on, setOn] = useState<string[]>(['barbell', 'bike']);
    const opts = ['Šipka i tegovi', 'Bučice', 'Leg press', 'Kabl', 'Bicikl', 'Veslo'];
    return (
      <View className="gap-2">
        {opts.map((label) => (
          <OptionRow
            key={label}
            label={label}
            mode="multi"
            selected={on.includes(label)}
            onPress={() =>
              setOn((s) => (s.includes(label) ? s.filter((x) => x !== label) : [...s, label]))
            }
          />
        ))}
      </View>
    );
  },
};

export const SaObjasnjenjem: Story = {
  render: () => (
    <View className="gap-2">
      <OptionRow
        label="Prihvatam laku nedelju"
        detail="−10% težine, manje serija, bicikl lagano"
        selected
        icon="check-circle"
      />
      <OptionRow
        label="Odloži tri dana"
        detail="Predlog se vraća ako signali ostanu"
        icon="clock"
      />
      <OptionRow
        label="Zaključano — kapija za skok"
        detail="Nedostaje: procena fizioterapeuta"
        disabled
        icon="lock"
      />
    </View>
  ),
};
