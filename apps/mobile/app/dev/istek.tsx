import { Text } from '@complete-athlete/ui';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { authLog, expireAccessTokenForDev } from '../../src/api/client';
import { athletes } from '../../src/api/endpoints';

/** Dev: pokvari pristupni token pa pozove /athletes — ceo put 401 → refresh → retry, bez čekanja 15 min. */
export default function DevExpire() {
  const [lines, setLines] = useState<string[]>(['radim…']);
  useEffect(() => {
    void (async () => {
      await expireAccessTokenForDev();
      let outcome: string;
      try {
        const list = await athletes.list();
        outcome = `OK · atleta: ${list.length}`;
      } catch (e) {
        outcome = `GREŠKA · ${e instanceof Error ? `${e.name}: ${e.message}` : String(e)}`;
      }
      setLines(
        [outcome, '— dnevnik —', ...authLog].map(
          (l, i) => `${String(i + 1).padStart(2, '0')} ${l}`,
        ),
      );
    })();
  }, []);
  return (
    <View className="flex-1 gap-2 bg-bg px-gutter pt-24">
      {lines.map((l) => (
        <Text key={l} variant="bodySm">
          {l}
        </Text>
      ))}
    </View>
  );
}
