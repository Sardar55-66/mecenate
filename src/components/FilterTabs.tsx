import { observer } from 'mobx-react-lite';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { feedStore, type FeedTierFilter } from '../stores/feedStore';
import { colors, radii, space, typography } from '../theme/tokens';

const tabs: { id: FeedTierFilter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'free', label: 'Бесплатные' },
  { id: 'paid', label: 'Платные' },
];

export const FilterTabs = observer(function FilterTabs() {
  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        {tabs.map((tab) => {
          const active = feedStore.tier === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => feedStore.setTier(tab.id)}
              style={({ pressed }) => [
                styles.tab,
                active && styles.tabActive,
                pressed && !active && styles.tabPressed,
              ]}
            >
              <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 2,
    minHeight: 40,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: space.sm,
    borderRadius: radii.tabPill,
  },
  tabActive: {
    backgroundColor: colors.accent,
  },
  tabPressed: {
    opacity: 0.85,
  },
  label: {
    ...typography.caption,
    color: colors.tabInactive,
  },
  labelActive: {
    ...typography.captionBold,
    color: colors.surface,
  },
});
