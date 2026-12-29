import type { ShopEntry, ShopStockRow, StepShopUnlock } from '../types/guide';
import { VALISTHEA_SHOPS } from './fullBestiaryAndShops';

const MIGRATING_ROLLS: Readonly<Record<string, string>> = {
  'shop-02': 'Idylls of the Empire Orchestrion Roll',
  'shop-04': 'Lovely, Dark, and Deep Orchestrion Roll',
  'shop-06': 'Into the Mire Orchestrion Roll',
  'shop-07': 'Night Terrors Orchestrion Roll',
};

function stockMilestone(shop: ShopEntry, row: ShopStockRow): string {
  if (row.item === 'Eikonoklasm Orchestrion Roll') return 'Echoes clear';
  if (shop.id === 'shop-17' && row.item === 'Cascade Orchestrion Roll') return 'Rising Tide clear';
  if (row.available === 'Hide Hideaway') return 'Hide, Hideaway';
  return row.available.replace(/ \[\*\d+\]$/, '');
}

// Keep the price and stock source single: only the timing and buying advice are route data.
export function merchantWave(
  milestone: string,
  trigger: string,
  recommendation?: string,
  recommended: readonly string[] = [],
): StepShopUnlock {
  const merchants: StepShopUnlock['merchants'] = [];
  for (const shop of VALISTHEA_SHOPS) {
    const items: StepShopUnlock['merchants'][number]['items'] = [];
    for (const row of shop.items) {
      if (stockMilestone(shop, row) !== milestone) continue;
      const footnote = row.available.match(/\[\*\d+\]/)?.[0];
      const availabilityNote = footnote ? shop.notes.split(/; (?=\[\*)/).find((note) => note.startsWith(footnote))?.replace(/^\[\*\d+\]:?\s*/, '') : undefined;
      items.push({
        ...row,
        recommended: recommended.includes(row.item),
        migrates: MIGRATING_ROLLS[shop.id] === row.item,
        availabilityNote,
      });
    }
    if (items.length > 0) merchants.push({ shopId: shop.id, vendor: shop.name, items });
  }
  return { trigger, recommendation, merchants };
}
