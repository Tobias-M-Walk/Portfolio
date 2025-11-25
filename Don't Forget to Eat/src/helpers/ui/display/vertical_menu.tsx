import React from 'react';
import { View, Text, ViewStyle, StyleSheet } from 'react-native';

import { useTheme, Theme } from '../../../constants/CSS/theme_context';

import { MenuItem, VerticalMenuProps } from '../../../constants/data_struct/data_interface';
import ListItem from './list_item';



// Vertical list of menu items used in settings and navigation panels
export function VerticalMenu({ title, items, containerStyle }: VerticalMenuProps) {
  const { colors, spacing, radii } = useTheme();
  const styles = makeStyles(colors, spacing, radii);
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.title}>{title}</Text>
      {items.map((item, index) => (
        <ListItem
          key={index}
          title={<Text style={styles.itemLabel}>{item.label}</Text>}
          subtitle={item.description && <Text style={styles.itemDescription}>{item.description}</Text>}
          onPress={item.onPress}
          variant="menu"
          style={styles.item}
        />
      ))}
    </View>
  );
}

// Helper to construct a VerticalMenu item set
export function VerticalMenuHelper(title: string, items: MenuItem[]) {
  return {
    title,
    items,
  };
}

function makeStyles(colors: Theme['colors'], spacing: Theme['spacing'], radii: Theme['radii']) {
  return StyleSheet.create({
    container: { flex: 1 },
    title: { fontSize: 30, fontWeight: 'bold', color: colors.mainContent, marginBottom: spacing.xl },
    item: {
      backgroundColor: colors.cardBackground,
      padding: spacing.lg,
      borderRadius: radii.md,
      marginBottom: spacing.lg,
    },
    itemLabel: { color: colors.mainContent, fontSize: 20, marginBottom: spacing.xs },
    itemDescription: { color: colors.descriptionText, fontSize: 12 },
  });
}

