import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useShoppingItems } from '../hooks/useShoppingItems';
import { Colors, Typography, Borders, Shadows } from '../constants/theme';

const HOUSEHOLD_ID = process.env.EXPO_PUBLIC_HOUSEHOLD_ID ?? '';

export function AddShoppingItemScreen() {
  const router = useRouter();
  const { add } = useShoppingItems(HOUSEHOLD_ID);

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter an item name.');
      return;
    }
    setSaving(true);
    try {
      await add(name.trim(), quantity);
      router.back();
    } catch {
      Alert.alert('Error', 'Could not add item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        {/* Item name */}
        <Text style={styles.label}>Item</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Oat milk"
          placeholderTextColor="#BBBBBB"
          value={name}
          onChangeText={setName}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={handleSave}
        />

        {/* Quantity stepper */}
        <Text style={styles.label}>Quantity</Text>
        <View style={styles.stepper}>
          <TouchableOpacity
            style={[styles.stepBtn, quantity <= 1 && styles.stepBtnDisabled]}
            onPress={() => setQuantity(q => Math.max(1, q - 1))}
            disabled={quantity <= 1}
          >
            <Ionicons name="remove" size={22} color={Colors.stroke} />
          </TouchableOpacity>

          <View style={styles.quantityDisplay}>
            <Text style={styles.quantityText}>{quantity}</Text>
          </View>

          <TouchableOpacity
            style={styles.stepBtn}
            onPress={() => setQuantity(q => q + 1)}
          >
            <Ionicons name="add" size={22} color={Colors.stroke} />
          </TouchableOpacity>
        </View>

        {/* Save */}
        <TouchableOpacity
          style={[styles.saveButton, (!name.trim() || saving) && styles.saveButtonDisabled]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>{saving ? 'Adding...' : 'Add to List'}</Text>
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
  content: {
    padding: 20,
    gap: 8,
  },
  label: {
    fontFamily: Typography.header,
    fontSize: 14,
    color: Colors.stroke,
    marginTop: 16,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: Typography.body,
    fontSize: 16,
    color: Colors.stroke,
    ...Shadows.postIt,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.white,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  stepBtnDisabled: {
    opacity: 0.35,
  },
  quantityDisplay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    backgroundColor: Colors.shoppingPink,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    borderRadius: 14,
    shadowColor: Colors.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  quantityText: {
    fontFamily: Typography.header,
    fontSize: 22,
    color: Colors.stroke,
  },
  saveButton: {
    backgroundColor: Colors.shoppingPink,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    borderRadius: Borders.radius,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
    ...Shadows.postIt,
  },
  saveButtonDisabled: {
    opacity: 0.45,
  },
  saveButtonText: {
    fontFamily: Typography.header,
    fontSize: 18,
    color: Colors.stroke,
  },
});
