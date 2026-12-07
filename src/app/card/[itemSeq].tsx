import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { AppText } from '@/components/AppText';
import { Placeholder } from '@/components/Placeholder';
import { addRecent } from '@/data/recent';
import type { ProductKind } from '@/data/types';

type Params = { itemSeq: string; nameEn?: string; nameKo?: string; kind?: string };

/** T-2 temporary Card screen. Opening it records the product in "Recently viewed" (S-8-1). */
export default function CardScreen() {
  const { itemSeq, nameEn = '', nameKo = '', kind } = useLocalSearchParams<Params>();
  const productKind: ProductKind = kind === 'supplement' ? 'supplement' : 'otc';

  useEffect(() => {
    void addRecent({ itemSeq, nameEn, nameKo, kind: productKind }).catch(() => undefined);
  }, [itemSeq, nameEn, nameKo, productKind]);

  return (
    <Placeholder title="Card" message="Card screen — coming next.">
      <AppText variant="label">{nameEn}</AppText>
      <AppText variant="body2Ko" color="secondary">
        {nameKo}
      </AppText>
      <AppText variant="caption" color="secondary">
        ID {itemSeq}
      </AppText>
    </Placeholder>
  );
}
