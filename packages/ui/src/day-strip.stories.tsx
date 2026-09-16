import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { View } from 'react-native';
import { DayStrip, type DayStripDay } from './day-strip';
import { Text } from './text';

const WEEK: DayStripDay[] = [
  { date: '2026-09-14', weekday: 'pon', day: 14, state: 'done', session: 'A' },
  { date: '2026-09-15', weekday: 'uto', day: 15, state: 'done', session: 'Z' },
  { date: '2026-09-16', weekday: 'sre', day: 16, state: 'rest' },
  { date: '2026-09-17', weekday: 'čet', day: 17, state: 'planned', session: 'B' },
  { date: '2026-09-18', weekday: 'pet', day: 18, state: 'planned', session: 'R' },
  { date: '2026-09-19', weekday: 'sub', day: 19, state: 'planned', session: 'C' },
  { date: '2026-09-20', weekday: 'ned', day: 20, state: 'rest' },
];

const meta = {
  title: 'Komponente/Traka dana',
  component: DayStrip,
  args: { days: WEEK, selected: '2026-09-16', onSelect: () => {} },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof DayStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Nedelja: Story = {
  render: function Render() {
    const [sel, setSel] = useState('2026-09-16');
    return <DayStrip days={WEEK} selected={sel} onSelect={setSel} />;
  },
};

/** Nedelja koja nije prošla kako je planirano — tačka nosi stanje, ne cela pilula. */
export const SaPropustima: Story = {
  render: function Render() {
    const days: DayStripDay[] = [
      { date: '2026-09-07', weekday: 'pon', day: 7, state: 'done', session: 'A' },
      { date: '2026-09-08', weekday: 'uto', day: 8, state: 'abandoned', session: 'Z' },
      { date: '2026-09-09', weekday: 'sre', day: 9, state: 'rest' },
      { date: '2026-09-10', weekday: 'čet', day: 10, state: 'missed', session: 'B' },
      { date: '2026-09-11', weekday: 'pet', day: 11, state: 'done', session: 'R' },
      { date: '2026-09-12', weekday: 'sub', day: 12, state: 'done', session: 'C' },
      { date: '2026-09-13', weekday: 'ned', day: 13, state: 'rest' },
    ];
    const [sel, setSel] = useState('2026-09-10');
    return (
      <View className="gap-3">
        <DayStrip days={days} selected={sel} onSelect={setSel} />
        <Text variant="bodySm">
          Zeleno urađeno · žuto prekinuto · crveno propušteno · sivo planirano · bez tačke nema
          treninga
        </Text>
      </View>
    );
  },
};
