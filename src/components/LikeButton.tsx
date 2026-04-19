import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import { colors, radii, space, typography } from '../theme/tokens';

type Props = {
  likesCount: number;
  liked: boolean;
  busy?: boolean;
  onPress: () => void;
};

export function LikeButton({ likesCount, liked, busy, onPress }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const [displayCount, setDisplayCount] = useState(likesCount);

  useEffect(() => {
    setDisplayCount(likesCount);
  }, [likesCount]);

  const pulse = () => {
    Animated.sequence([
      Animated.spring(scale, {
        toValue: 1.22,
        useNativeDriver: true,
        friction: 6,
        tension: 120,
      }),
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 8,
        tension: 100,
      }),
    ]).start();
  };

  const handlePress = () => {
    if (busy) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    pulse();
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={busy}
      style={({ pressed }) => [
        styles.row,
        liked ? styles.rowLiked : styles.rowIdle,
        pressed && styles.rowPressed,
        busy && styles.rowBusy,
      ]}
    >
      <Animated.View style={[styles.heartWrap, { transform: [{ scale }] }]}>
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={16}
          color={liked ? colors.surface : colors.textSecondary}
        />
      </Animated.View>
      <Text style={[styles.count, liked && styles.countLiked]}>{displayCount}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingLeft: 6,
    paddingRight: space.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  rowIdle: {
    backgroundColor: colors.chipBg,
  },
  rowLiked: {
    backgroundColor: colors.likePillActive,
  },
  rowPressed: {
    opacity: 0.92,
  },
  rowBusy: {
    opacity: 0.55,
  },
  heartWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  countLiked: {
    color: colors.surface,
  },
});
