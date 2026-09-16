import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { Banner } from './banner';

const meta = {
  title: 'Komponente/Traka',
  component: Banner,
  args: { tone: 'neutral', title: 'Naslov trake' },
  argTypes: {
    tone: { control: 'select', options: ['info', 'success', 'warning', 'danger', 'neutral'] },
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {
  args: {
    tone: 'warning',
    title: 'Koleno levo — od utorka',
    detail: 'Prošao, slabiji, isti ili gori?',
  },
};

export const Tonovi: Story = {
  render: () => (
    <View className="gap-3">
      <Banner
        tone="info"
        title="Gate za skok traži procenu fizioterapeuta"
        detail="Tvoji rezultati iz sale su spremni."
      />
      <Banner
        tone="success"
        title="Kapija za trčanje je otvorena"
        detail="Od ove nedelje ulazi lagano trčanje."
      />
      <Banner
        tone="warning"
        title="Umor 3 dana zaredom"
        detail="Predlažemo laku nedelju. Snaga se ne gubi za sedam dana."
      />
      <Banner
        tone="danger"
        title="Crvena zastavica — koleno levo"
        detail="Danas nema vežbi za noge. Skida je samo stručnjak."
      />
      <Banner
        tone="neutral"
        title="Plan je gotov"
        detail="12 nedelja od 14. septembra. Sledeći korak je ponovna procena."
      />
    </View>
  ),
};

/** Traka na „Danas" je red onoga što duguješ — sa radnjom ili bez nje. */
export const SaRadnjom: Story = {
  render: () => (
    <View className="gap-3">
      <Banner
        tone="warning"
        title="Koleno levo — od utorka"
        detail="Prošao, slabiji, isti ili gori?"
        action={{ label: 'Odgovori', onPress: () => {} }}
      />
      <Banner
        tone="info"
        title="Nastavi procenu"
        detail="Dan B je spreman od četvrtka."
        action={{ label: 'Nastavi', onPress: () => {} }}
      />
      <Banner tone="neutral" title="Jutarnja težina nije upisana" onDismiss={() => {}} />
    </View>
  ),
};

/** Srpski je duži od engleskog — traka mora da izdrži celu rečenicu iz engine-a. */
export const DugTekst: Story = {
  render: () => (
    <View className="gap-3">
      <Banner
        tone="danger"
        title="Oštar ili neobičan osećaj u kolenu"
        detail="Prekidamo vežbu odmah i prolazimo kroz pet pitanja o kolenu."
        action={{ label: 'Pitanja', onPress: () => {} }}
      />
      <Banner
        tone="warning"
        title="Bol 6/10 u zglobu"
        detail="Skraćujemo opseg na deo bez bola i spuštamo na 60 kg; kraći opseg ne vraća težinu gore. Ti odlučuješ."
      />
    </View>
  ),
};
