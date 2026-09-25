import { Text } from '@complete-athlete/ui';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { authLog, loadTokens, tokenStorageError } from '../../src/api/client';
import { readTokens } from '../../src/api/tokens';
import { devErrors } from '../../src/lib/devlog';

/** Dev: šta drži keychain naspram memorije — za lov na odjavu posle reload-a. */
export default function DevKeychain() {
  const [lines, setLines] = useState<string[]>(['čitam…']);
  useEffect(() => {
    void (async () => {
      const out: string[] = [];
      try {
        const stored = await readTokens();
        const mem = await loadTokens();
        out.push(`storage error: ${tokenStorageError ?? 'nema'}`);
        out.push(
          `keychain refresh: ${stored ? `${stored.refreshToken.slice(0, 8)}… (${stored.refreshToken.length})` : 'prazno'}`,
        );
        out.push(
          `memorija refresh: ${mem ? `${mem.refreshToken.slice(0, 8)}… (${mem.refreshToken.length})` : 'prazno'}`,
        );
        out.push(`isti: ${stored && mem ? String(stored.refreshToken === mem.refreshToken) : '—'}`);
        out.push('— dnevnik —', ...authLog, '— greške —', ...devErrors);
      } catch (e) {
        out.push(`greška: ${e instanceof Error ? e.message : String(e)}`);
      }
      // Lines repeat (the same log entry twice), so the key carries its position in the list.
      setLines(out.map((l, i) => `${String(i + 1).padStart(2, '0')} ${l}`));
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
