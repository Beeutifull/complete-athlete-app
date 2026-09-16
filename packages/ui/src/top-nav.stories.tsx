import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { Text } from './text';
import { TopNav } from './top-nav';

const meta = {
  title: 'Komponente/Gornja navigacija',
  component: TopNav,
  args: { title: 'Procena', onBack: () => {} },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof TopNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {};

/** Šest oblika iz kita — svi su ista tri mesta: nazad, naslov, jedna stvar desno. */
export const Oblici: Story = {
  render: () => (
    <View className="gap-4">
      <View className="bg-surface/30">
        <TopNav onBack={() => {}} />
      </View>
      <View className="bg-surface/30">
        <TopNav title="Spremnost" onBack={() => {}} />
      </View>
      <View className="bg-surface/30">
        <TopNav title="Procena" onBack={() => {}} step={{ step: 4, total: 9 }} />
      </View>
      <View className="bg-surface/30">
        <TopNav title="Procena" onBack={() => {}} skip={{ label: 'Preskoči', onPress: () => {} }} />
      </View>
      <View className="bg-surface/30">
        <TopNav
          title="Sesija"
          onBack={() => {}}
          action={{ icon: 'settings', label: 'Podešavanja', onPress: () => {} }}
        />
      </View>
      <View className="bg-surface/30">
        <TopNav
          onBack={() => {}}
          progress={4 / 9}
          skip={{ label: 'Preskoči', onPress: () => {} }}
        />
      </View>
    </View>
  ),
};

/** Duga imena moraju da se prelome ili skrate, ne da izguraju oznaku koraka. */
export const DugNaslov: Story = {
  render: () => (
    <View className="gap-4">
      <TopNav
        title="Relativna snaga i testovi pokreta"
        onBack={() => {}}
        step={{ step: 7, total: 9 }}
      />
      <Text variant="bodySm">Naslov uzima preostali prostor; oznaka koraka se ne pomera.</Text>
    </View>
  ),
};
