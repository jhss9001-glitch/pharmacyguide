import { OctagonAlert, Search, X } from 'lucide-react-native';
import { useState, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  value: string;
  onChangeText: (v: string) => void;
  onSubmit: () => void;
  error?: string;
  placeholder?: string;
  /** v3.1.0: `pill` = round ends + float shadow (Home, over the hero edge). */
  shape?: 'default' | 'pill';
  /** Lets a screen move focus here (camera "Type the name" → Home). */
  inputRef?: Ref<TextInputInstance>;
};

/** DESIGN2 §9.3. Enter key = search; no separate search button. */
export function SearchField({ value, onChangeText, onSubmit, error, placeholder = 'e.g. Madecassol, 마데카솔', shape = 'default', inputRef }: Props) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? t.color.border.negative : focused ? t.color.border.focus : t.color.border.default;
  const borderWidth = error || focused ? t.strokes.strong : t.strokes.default;

  return (
    <View>
      <View
        style={[
          styles.box,
          shape === 'pill' ? t.shadows.float : null,
          {
            minHeight: t.sizes.controlLarge,
            paddingLeft: t.layout.insetControl,
            paddingRight: value ? t.layout.tight : t.layout.insetControl,
            gap: t.layout.gapInline,
            borderRadius: shape === 'pill' ? t.radii.pill : t.radii.control,
            backgroundColor: t.color.bg.surface,
            borderColor,
            borderWidth,
          },
        ]}
      >
        <View accessible={false} importantForAccessibility="no-hide-descendants">
          <Search size={t.sizes.iconM} color={t.color.icon.secondary} />
        </View>
        <TextInput
          ref={inputRef}
          accessibilityLabel="Search products"
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={t.color.text.secondary}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          cursorColor={t.color.border.focus}
          selectionColor={t.color.border.focus}
          underlineColorAndroid="transparent"
          maxFontSizeMultiplier={t.maxFontScale}
          style={[styles.input, t.text.body1, { color: t.color.text.primary }]}
        />
        {value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => onChangeText('')}
            style={({ pressed }) => [styles.clear, { width: t.sizes.touchMin, height: t.sizes.touchMin, opacity: pressed ? t.opacities.pressed : 1 }]}
          >
            <X size={t.sizes.iconM} color={t.color.icon.secondary} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View accessibilityLiveRegion="polite" style={[styles.row, { marginTop: t.layout.gapInline, gap: t.layout.tight }]}>
          <View accessible={false} importantForAccessibility="no-hide-descendants">
            <OctagonAlert size={t.sizes.iconS} color={t.color.icon.negative} />
          </View>
          <AppText variant="detail1" color="negative">
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, minWidth: 0, paddingVertical: 0, outlineWidth: 0 },
  clear: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
});
