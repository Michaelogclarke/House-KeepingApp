import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MealRow } from '../components/MealRow';
import { useMeals } from '../hooks/useMeals';
import { Colors, Typography, Borders, Shadows } from '../constants/theme';

const HOUSEHOLD_ID = process.env.EXPO_PUBLIC_HOUSEHOLD_ID ?? '';

export function MealsScreen() {
  const { meals, loading, toggleFavourite, remove, add } = useMeals(HOUSEHOLD_ID);
  const [inputText, setInputText] = useState('');

  const handleAdd = async () => {
    const name = inputText.trim();
    if (!name) return;
    setInputText('');
    try {
      await add(name);
    } catch {
      Alert.alert('Error', 'Could not add meal.');
    }
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Remove meal?', `"${name}"`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => remove(id) },
    ]);
  };

  const favourites = meals.filter(m => m.is_favourite);
  const rest = meals.filter(m => !m.is_favourite);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.headerStrip}>
        <Text style={styles.headerText}>What's for dinner?</Text>
        <Text style={styles.headerSub}>Tap a meal to view the recipe · Long press to remove</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.stroke} style={{ marginTop: 40 }} />
      ) : meals.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="restaurant-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyText}>{'No meals yet!\nAdd your favourites below.'}</Text>
        </View>
      ) : (
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {favourites.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Favourites</Text>
              {favourites.map((meal, i) => (
                <MealRow
                  key={meal.id}
                  meal={meal}
                  index={i}
                  onFavourite={toggleFavourite}
                  onDelete={handleDelete}
                />
              ))}
            </>
          )}
          {rest.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>All meals</Text>
              {rest.map((meal, i) => (
                <MealRow
                  key={meal.id}
                  meal={meal}
                  index={favourites.length + i}
                  onFavourite={toggleFavourite}
                  onDelete={handleDelete}
                />
              ))}
            </>
          )}
          <View style={{ height: 16 }} />
        </ScrollView>
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add a meal..."
          placeholderTextColor="#AAAAAA"
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={[styles.addButton, !inputText.trim() && styles.addButtonDisabled]}
          onPress={handleAdd}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>+</Text>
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
  headerStrip: {
    backgroundColor: Colors.mealsOrange,
    borderBottomWidth: Borders.width,
    borderBottomColor: Colors.stroke,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
  },
  headerText: {
    fontFamily: Typography.header,
    fontSize: 22,
    color: Colors.stroke,
  },
  headerSub: {
    fontFamily: Typography.header,
    fontSize: 11,
    color: Colors.stroke,
    opacity: 0.65,
    marginTop: 2,
  },
  list: { flex: 1 },
  listContent: { paddingTop: 10 },
  sectionLabel: {
    fontFamily: Typography.header,
    fontSize: 13,
    color: '#888',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingBottom: 60,
  },
  emptyText: {
    fontFamily: Typography.body,
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 26,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 8,
    borderTopWidth: Borders.width,
    borderTopColor: Colors.stroke,
    backgroundColor: Colors.fridgeEnamel,
  },
  input: {
    flex: 1,
    fontFamily: Typography.body,
    fontSize: 15,
    color: Colors.stroke,
    backgroundColor: Colors.white,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: Borders.radius,
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...Shadows.postIt,
  },
  addButton: {
    width: 52,
    height: 52,
    backgroundColor: Colors.mealsOrange,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: Borders.radius,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.postIt,
  },
  addButtonDisabled: { opacity: 0.45 },
  addButtonText: {
    fontFamily: Typography.header,
    fontSize: 30,
    color: Colors.stroke,
    lineHeight: 34,
  },
});
