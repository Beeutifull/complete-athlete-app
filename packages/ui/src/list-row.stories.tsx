import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { ListRow } from './list-row';

const meta = {
  title: 'Komponente/Red liste',
  component: ListRow,
  args: { title: 'Snaga A', meta: '18 serija · 70 min', icon: 'strength' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ListRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {};

/** Dnevnik: najnovija sesija prva, status se vidi sa strane. */
export const Dnevnik: Story = {
  render: () => (
    <View className="gap-2">
      <ListRow
        title="Snaga A"
        meta="16. sep · 18 serija · 4 850 kg"
        icon="strength"
        tileClassName="bg-accent"
        trailing="check"
      />
      <ListRow
        title="Zone 2 bicikl"
        meta="15. sep · 40 min · puls 132"
        icon="cardio"
        tileClassName="bg-info"
      />
      <ListRow
        title="Snaga B"
        meta="12. sep · prekinuto posle 6 serija"
        icon="blocked"
        tileClassName="bg-raised"
      />
      <ListRow
        title="Snaga C"
        meta="10. sep · propušteno"
        icon="close"
        tileClassName="bg-raised"
        trailing="none"
      />
    </View>
  ),
};

/** Podešavanja: isti red, drugi sadržaj sa desne strane. */
export const Podesavanja: Story = {
  render: () => (
    <View className="gap-2">
      <ListRow title="Vremenska zona" value="Europe/Belgrade" icon="timezone" />
      <ListRow title="Jezik" value="Srpski" icon="language" />
      <ListRow title="Aktivan plan" meta="Hybrid Return — nedelja 4 od 12" icon="calendar" />
      <ListRow title="Izvoz podataka" icon="export" />
      <ListRow title="Brisanje naloga" icon="delete" tileClassName="bg-danger" />
    </View>
  ),
};
