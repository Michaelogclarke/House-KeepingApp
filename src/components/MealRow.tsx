import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Borders } from '../constants/theme';
import type { Meal } from '../types';

interface MealRowProps {
  meal: Meal;
  index: number;
  onFavourite: (id: string, isFavourite: boolean) => void;
  onDelete: (id: string, name: string) => void;
}

function formatLastCooked(dateStr: string | null): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Cooked today';
  if (diffDays === 1) return 'Cooked yesterday';
  if (diffDays < 7) return `Cooked ${diffDays} days ago`;
  if (diffDays < 30) return `Cooked ${Math.floor(diffDays / 7)}w ago`;
  return `Cooked ${Math.floor(diffDays / 30)}mo ago`;
}

export function MealRow({ meal, index, onFavourite, onDelete }: MealRowProps) {
  const router = useRouter();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <MotiView
      from={{ opacity: 0, translateX: -24 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: 'spring', damping: 16, stiffness: 160, delay: index * 50 }}
    >
      <Animated.View style={[styles.card, animatedStyle]}>
        <View style={styles.accentStrip} />

        <Pressable
          style={styles.body}
          onPressIn={() => { scale.value = withSpring(0.97, { damping: 15, stiffness: 300 }); }}
          onPressOut={() => { scale.value = withSpring(1, { damping: 12, stiffness: 200 }); }}
          onPress={() => router.push(`/meals/${meal.id}`)}
          onLongPress={() => onDelete(meal.id, meal.name)}
        >
          <View style={styles.textBlock}>
            <Text style={styles.name} numberOfLines={1}>{meal.name}</Text>
            {meal.description ? (
              <Text style={styles.description} numberOfLines={1}>{meal.description}</Text>
            ) : null}
            {meal.last_cooked ? (
              <Text style={styles.lastCooked}>{formatLastCooked(meal.last_cooked)}</Text>
            ) : null}
          </View>

          <View style={styles.rightActions}>
            <Pressable
              onPress={() => onFavourite(meal.id, !meal.is_favourite)}
              hitSlop={12}
            >
              <Ionicons
                name={meal.is_favourite ? 'heart' : 'heart-outline'}
                size={22}
                color={meal.is_favourite ? Colors.completionRed : '#CCCCCC'}
              />
            </Pressable>
            <Ionicons name="chevron-forward" size={18} color="#CCCCCC" />
          </View>
        </Pressable>
      </Animated.View>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: 14,
    marginHorizontal: 14,
    marginVertical: 6,
    overflow: 'hidden',
    shadowColor: Colors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
  accentStrip: {
    width: 10,
    backgroundColor: Colors.mealsOrange,
    borderRightWidth: Borders.width,
    borderRightColor: Borders.color,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 10,
  },
  textBlock: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontFamily: Typography.body,
    fontSize: 16,
    color: Colors.stroke,
  },
  description: {
    fontFamily: Typography.header,
    fontSize: 13,
    color: '#666',
  },
  lastCooked: {
    fontFamily: Typography.header,
    fontSize: 11,
    color: Colors.mealsOrange,
    marginTop: 2,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
