import type { ReactNode } from 'react';
import { View } from 'react-native';

/**
 * Tiles in rows of three. A short last row is centred, the way the kit lays out five answers as
 * 3 + 2 — a lone tile stretched to full width would read as a button, and a tile pushed to the
 * left leaves a hole the eye keeps returning to.
 *
 * The children are laid out as given; each tile grows equally within its row, so a full row and a
 * short row have tiles of the same width.
 */
export interface TileGridProps {
  children: ReactNode[];
  columns?: number;
  gap?: number;
}

export function TileGrid({ children, columns = 3, gap = 8 }: TileGridProps) {
  const rows: ReactNode[][] = [];
  for (let i = 0; i < children.length; i += columns) rows.push(children.slice(i, i + columns));
  return (
    <View style={{ gap }}>
      {rows.map((row, i) => (
        <View key={String(i)} className="flex-row justify-center" style={{ gap }}>
          {row.map((tile, j) => (
            <View
              key={String(j)}
              style={{ flexBasis: `${100 / columns}%`, flexGrow: 0, flexShrink: 1, padding: 0 }}
              className="flex-row"
            >
              {tile}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
