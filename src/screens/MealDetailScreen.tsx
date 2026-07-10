import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getMeal, updateMeal, markMealCooked, toggleMealFavourite, deleteMeal } from '../lib/supabase';
import { Colors, Typography, Borders, Shadows } from '../constants/theme';
import type { Meal } from '../types';

function formatLastCooked(dateStr: string | null): string {
  if (!dateStr) return 'Never cooked';
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Cooked today';
  if (diffDays === 1) return 'Cooked yesterday';
  if (diffDays < 7) return `Cooked ${diffDays} days ago`;
  if (diffDays < 30) return `Cooked ${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
  return `Cooked ${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) > 1 ? 's' : ''} ago`;
}

export function MealDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();

  const [meal, setMeal] = useState<Meal | null>(null);
  const [loading, setLoading] = useState(true);
  const [ingredients, setIngredients] = useState('');
  const [steps, setSteps] = useState('');
  const [isFavourite, setIsFavourite] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await getMeal(id);
        if (data) {
          setMeal(data);
          setIngredients(data.ingredients ?? '');
          setSteps(data.steps ?? '');
          setIsFavourite(data.is_favourite);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (!meal) return;
    navigation.setOptions({
      title: meal.name,
      headerRight: () => (
        <TouchableOpacity onPress={handleToggleFavourite} style={{ marginRight: 8 }}>
          <Ionicons
            name={isFavourite ? 'heart' : 'heart-outline'}
            size={24}
            color={isFavourite ? Colors.completionRed : Colors.stroke}
          />
        </TouchableOpacity>
      ),
    });
  }, [meal, isFavourite]);

  const handleToggleFavourite = useCallback(async () => {
    const next = !isFavourite;
    setIsFavourite(next);
    await toggleMealFavourite(id, next);
  }, [id, isFavourite]);

  const handleSaveIngredients = useCallback(async () => {
    await updateMeal(id, { ingredients });
  }, [id, ingredients]);

  const handleSaveSteps = useCallback(async () => {
    await updateMeal(id, { steps });
  }, [id, steps]);

  const handleCookTonight = () => {
    Alert.alert('Cooking tonight?', `Mark "${meal?.name}" as cooked today?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Yes!',
        onPress: async () => {
          const now = new Date().toISOString();
          await markMealCooked(id);
          setMeal(prev => prev ? { ...prev, last_cooked: now } : prev);
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.stroke} />
      </View>
    );
  }

  if (!meal) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Meal not found.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Header card */}
        <View style={styles.headerCard}>
          <View style={styles.accentStrip} />
          <View style={styles.headerBody}>
            <Text style={styles.mealName}>{meal.name}</Text>
            {meal.description ? (
              <Text style={styles.mealDescription}>{meal.description}</Text>
            ) : null}
            <Text style={styles.lastCooked}>{formatLastCooked(meal.last_cooked)}</Text>
          </View>
        </View>

        {/* Ingredients */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="list" size={18} color={Colors.stroke} />
            <Text style={styles.sectionTitle}>Ingredients</Text>
          </View>
          <TextInput
            style={styles.textArea}
            value={ingredients}
            onChangeText={setIngredients}
            onBlur={handleSaveIngredients}
            placeholder={'e.g.\n2 cloves garlic\n400g pasta\n1 tin tomatoes'}
            placeholderTextColor="#BBBBBB"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-text-outline" size={18} color={Colors.stroke} />
            <Text style={styles.sectionTitle}>Method</Text>
          </View>
          <TextInput
            style={styles.textArea}
            value={steps}
            onChangeText={setSteps}
            onBlur={handleSaveSteps}
            placeholder={'e.g.\n1. Boil water\n2. Fry garlic\n3. Add tomatoes'}
            placeholderTextColor="#BBBBBB"
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={{ height: 16 }} />
      </ScrollView>

      {/* Cook tonight button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.cookButton} onPress={handleCookTonight} activeOpacity={0.85}>
          <Ionicons name="flame" size={20} color={Colors.stroke} />
          <Text style={styles.cookButtonText}>Cooking Tonight</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.fridgeEnamel,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontFamily: Typography.body,
    fontSize: 16,
    color: '#999',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  headerCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: 14,
    overflow: 'hidden',
    ...Shadows.postIt,
  },
  accentStrip: {
    width: 10,
    backgroundColor: Colors.mealsOrange,
    borderRightWidth: Borders.width,
    borderRightColor: Borders.color,
  },
  headerBody: {
    flex: 1,
    padding: 16,
    gap: 4,
  },
  mealName: {
    fontFamily: Typography.body,
    fontSize: 22,
    color: Colors.stroke,
  },
  mealDescription: {
    fontFamily: Typography.header,
    fontSize: 14,
    color: '#666',
  },
  lastCooked: {
    fontFamily: Typography.header,
    fontSize: 12,
    color: Colors.mealsOrange,
    marginTop: 4,
  },
  section: {
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontFamily: Typography.header,
    fontSize: 16,
    color: Colors.stroke,
  },
  textArea: {
    backgroundColor: Colors.white,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: 14,
    padding: 14,
    minHeight: 140,
    fontFamily: Typography.header,
    fontSize: 14,
    color: Colors.stroke,
    lineHeight: 22,
    ...Shadows.postIt,
  },
  footer: {
    padding: 14,
    borderTopWidth: Borders.width,
    borderTopColor: Colors.stroke,
    backgroundColor: Colors.fridgeEnamel,
  },
  cookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.mealsOrange,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: Borders.radius,
    paddingVertical: 14,
    ...Shadows.postIt,
  },
  cookButtonText: {
    fontFamily: Typography.header,
    fontSize: 18,
    color: Colors.stroke,
  },
});
