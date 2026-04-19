import { StyleSheet, Text, View } from 'react-native';

import { colors, fontFamilies, radii } from '../theme/tokens';

const OUTER = 42;
/** Белый круг ~43% ширины контейнера (макет). */
const INNER = 18;

/**
 * Иконка доната на платной обложке: фиолетовый скруглённый квадрат,
 * внутри белый круг, в центре фиолетовый «$».
 */
export function PaidDonateIcon() {
  return (
    <View style={styles.outer} accessibilityLabel="Донат">
      <View style={styles.inner}>
        <Text style={styles.glyph}>$</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: OUTER,
    height: OUTER,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    width: INNER,
    height: INNER,
    borderRadius: INNER / 2,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    lineHeight: 16,
    color: colors.accent,
    marginTop: -1,
  },
});
