import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View } from 'react-native';

/**
 * Размытие обложки платного закрытого поста.
 * На Android без `experimentalBlurMethod="dimezisBlurView"` blur не рисуется — только полупрозрачная подложка.
 * На web `BlurView` даёт `backdrop-filter`; лёгкое затемнение сверху улегчает читаемость оверлея.
 */
export function PaidCoverBlur() {
  return (
    <>
      <BlurView
        intensity={Platform.OS === 'web' ? 48 : 88}
        tint="dark"
        experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : 'none'}
        blurReductionFactor={Platform.OS === 'android' ? 2.5 : 4}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={[StyleSheet.absoluteFillObject, styles.dim]} />
    </>
  );
}

const styles = StyleSheet.create({
  dim: {
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
});
