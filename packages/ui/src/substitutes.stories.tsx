import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { SubstituteList } from './substitutes';

const meta = {
  title: 'Komponente/Zamene',
  component: SubstituteList,
  args: { options: [], onSelect: () => {} },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SubstituteList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Zamena zbog bola: alternative dolaze iz plana, sa ocenom i cenom. */
export const ZbogBola: Story = {
  render: function Render() {
    const [sel, setSel] = useState('leg_press');
    return (
      <SubstituteList
        reason="pain"
        selected={sel}
        onSelect={setSel}
        options={[
          { exerciseId: 'leg_press', name: 'Potisak nogama (leg press)', grade: 'full', kg: 120 },
          { exerciseId: 'goblet_squat', name: 'Goblet čučanj', grade: 'partial', kg: 32 },
          { exerciseId: 'step_up', name: 'Iskorak na klupu', grade: 'fallback', kg: 16 },
          {
            exerciseId: 'front_squat',
            name: 'Prednji čučanj',
            grade: 'full',
            unavailable: 'Opterećuje isti zglob.',
          },
        ]}
      />
    );
  },
};

/** Zamena jer sprave nema — „Nemam ovo danas" upisuje spravu u missingEquipment. */
export const ZbogOpreme: Story = {
  render: function Render() {
    const [sel, setSel] = useState<string | undefined>(undefined);
    return (
      <SubstituteList
        reason="equipment"
        selected={sel}
        onSelect={setSel}
        options={[
          { exerciseId: 'db_bench_press', name: 'Bench sa bučicama', grade: 'full', kg: 26 },
          { exerciseId: 'push_up', name: 'Sklek', grade: 'partial' },
          {
            exerciseId: 'machine_chest_press',
            name: 'Potisak na spravi',
            grade: 'fallback',
            kg: 55,
            unavailable: 'Sprave nema u tvojoj sali.',
          },
        ]}
      />
    );
  },
};

/** Kad zamene nema, to se kaže — a ne prazan spisak. */
export const NemaZamene: Story = {
  render: () => <SubstituteList reason="pain" options={[]} onSelect={() => {}} />,
};
