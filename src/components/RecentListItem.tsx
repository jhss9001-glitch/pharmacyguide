import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { KIND_LABEL, type RecentItem } from '@/data/types';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  item: RecentItem;
  onOpen: () => void;
  onRemove: () => void;
};

const DOT = 8;

/**
 * DESIGN2 §9.5 Recent List Item (v3.1.0 flat row on the canvas).
 * Tap opens the card. Long press (single-pointer, WCAG 2.5.7), swipe left, or the TalkBack "Remove" action deletes
 * (no ✕ button since v3.1.0); the Home toast offers Undo.
 * The kind is shown by a colored dot AND its written label (WCAG 1.4.1).
 */
export function RecentListItem({ item, onOpen, onRemove }: Props) {
  const t = useTheme();
  const supplement = item.kind === 'supplement';
  return (
    <View style={{ borderBottomWidth: t.strokes.default, borderBottomColor: t.color.border.subtle }}>
      <Swipeable
        friction={2}
        rightThreshold={t.sizes.listItem}
        onSwipeableOpen={onRemove}
        renderRightActions={() => <View style={[styles.swipeBg, { backgroundColor: t.color.bg.negativeSubtle }]} />}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.nameEn}, ${item.nameKo}, ${KIND_LABEL[item.kind]}`}
          accessibilityHint="Long press or swipe left to remove"
          accessibilityActions={[{ name: 'remove', label: 'Remove' }]}
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === 'remove') onRemove();
          }}
          onPress={onOpen}
          onLongPress={onRemove}
          style={({ pressed }) => [
            styles.row,
            {
              minHeight: t.sizes.listItem,
              paddingVertical: t.layout.insetControl - t.layout.tight,
              gap: t.layout.gapInline + t.layout.tight,
              backgroundColor: pressed ? t.color.action.secondary.bgPressed : t.color.bg.canvas,
            },
          ]}
        >
          <View
            style={{ width: DOT, height: DOT, borderRadius: t.radii.pill, backgroundColor: supplement ? t.color.mark.supplement : t.color.mark.medicine }}
          />
          <View style={styles.text}>
            <AppText variant="label">{item.nameEn}</AppText>
            <AppText variant="body2Ko" color="secondary">
              {item.nameKo}
              {' · '}
              <AppText variant="detail1" color={supplement ? 'supplement' : 'brand'}>
                {KIND_LABEL[item.kind]}
              </AppText>
            </AppText>
          </View>
          <View accessible={false} importantForAccessibility="no-hide-descendants">
            <ChevronRight size={t.sizes.iconS} color={t.color.icon.secondary} />
          </View>
        </Pressable>
      </Swipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  text: { flex: 1 },
  swipeBg: { flex: 1 },
});
