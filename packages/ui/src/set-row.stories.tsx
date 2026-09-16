import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { View } from 'react-native';
import { Prescription } from './prescription';
import { SetRow, type SetState, type SetValues } from './set-row';
import { Text } from './text';

const meta = {
  title: 'Komponente/Red serije',
  component: SetRow,
  args: { index: 2, state: 'open', planned: { kg: 82.5, reps: 5 }, targetRpe: { min: 7, max: 8 } },
  argTypes: { state: { control: 'select', options: ['waiting', 'open', 'done', 'skipped'] } },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SetRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Otvorena: Story = {
  render: function Render() {
    const [v, setV] = useState<SetValues>({ kg: 82.5, reps: 5, rpe: 8 });
    return (
      <SetRow
        index={2}
        state="open"
        planned={{ kg: 82.5, reps: 5 }}
        values={v}
        targetRpe={{ min: 7, max: 8 }}
        onChange={setV}
        onConfirm={() => {}}
        onPain={() => {}}
      />
    );
  },
};

export const Stanja: Story = {
  render: () => (
    <View className="gap-1">
      {(
        [
          { index: 1, state: 'done', values: { kg: 82.5, reps: 5, rpe: 7 } },
          { index: 2, state: 'done', values: { kg: 82.5, reps: 5, rpe: 7.5 } },
          { index: 3, state: 'waiting' },
          { index: 4, state: 'skipped' },
        ] as { index: number; state: SetState; values?: SetValues }[]
      ).map((row) => (
        <SetRow
          key={row.index}
          index={row.index}
          state={row.state}
          planned={{ kg: 82.5, reps: 5 }}
          {...(row.values ? { values: row.values } : {})}
        />
      ))}
    </View>
  ),
};

/** Ceo blok jedne vežbe: propis, pa serije — druga otvorena, kontekst se ne gubi. */
export const UVezbi: Story = {
  render: function Render() {
    const [v, setV] = useState<SetValues>({ kg: 82.5, reps: 5, rpe: 8 });
    return (
      <View className="gap-3">
        <View className="gap-1">
          <Text variant="subheading">Zadnji čučanj</Text>
          <Prescription
            sets={3}
            reps={5}
            kg={82.5}
            rpe={{ min: 7, max: 8 }}
            restSec={150}
            why="Glavni obrazac; nosi najveći deo nedeljnog opterećenja."
          />
        </View>
        <View className="gap-1">
          <SetRow
            index={1}
            state="done"
            planned={{ kg: 82.5, reps: 5 }}
            values={{ kg: 82.5, reps: 5, rpe: 7 }}
          />
          <SetRow
            index={2}
            state="open"
            planned={{ kg: 82.5, reps: 5 }}
            values={v}
            targetRpe={{ min: 7, max: 8 }}
            onChange={setV}
            onConfirm={() => {}}
            onPain={() => {}}
          />
          <SetRow index={3} state="waiting" planned={{ kg: 82.5, reps: 5 }} />
        </View>
      </View>
    );
  },
};

/** Oprema menja korak: šipka 2,5 · sprava 5 · bučice 2 po ruci · sopstvena težina nema korak. */
export const KoracOpreme: Story = {
  render: function Render() {
    const [a, setA] = useState<SetValues>({ kg: 82.5, reps: 5 });
    const [b, setB] = useState<SetValues>({ kg: 60, reps: 10 });
    const [c, setC] = useState<SetValues>({ kg: 22, reps: 8 });
    const [d, setD] = useState<SetValues>({ reps: 8 });
    return (
      <View className="gap-4">
        <SetRow
          index={1}
          state="open"
          planned={{ kg: 82.5, reps: 5 }}
          values={a}
          onChange={setA}
          stepMode="kg"
        />
        <SetRow
          index={1}
          state="open"
          planned={{ kg: 60, reps: 10 }}
          values={b}
          onChange={setB}
          stepMode="pin"
        />
        <SetRow
          index={1}
          state="open"
          planned={{ kg: 22, reps: 8 }}
          values={c}
          onChange={setC}
          stepMode="pair"
        />
        <SetRow
          index={1}
          state="open"
          planned={{ reps: 8 }}
          values={d}
          onChange={setD}
          stepMode="none"
          perSide
        />
      </View>
    );
  },
};
