import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useChores } from '../hooks/useChores';
import { Colors, Typography, Borders, Shadows } from '../constants/theme';

const HOUSEHOLD_ID = process.env.EXPO_PUBLIC_HOUSEHOLD_ID ?? '';

const DAYS = [
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
  { label: 'Sun', value: 0 },
];

export function AddChoreScreen() {
  const router = useRouter();
  const { add } = useChores(HOUSEHOLD_ID);

  const [title, setTitle] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  // Empty selectedDays = every day
  const allDays = selectedDays.length === 0;

  const toggleDay = (day: number) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please enter a task name.');
      return;
    }
    setSaving(true);
    try {
      await add(
        title.trim(),
        assignedTo.trim() || undefined,
        selectedDays.length > 0 ? selectedDays : undefined
      );
      router.back();
    } catch {
      Alert.alert('Error', 'Could not save task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Task name */}
        <Text style={styles.label}>Task name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Hoover the living room"
          placeholderTextColor="#BBBBBB"
          value={title}
          onChangeText={setTitle}
          autoFocus
          returnKeyType="next"
        />

        {/* Days */}
        <Text style={styles.label}>Repeat on</Text>
        <View style={styles.dayRow}>
          {DAYS.map(day => {
            const selected = selectedDays.includes(day.value);
            return (
              <TouchableOpacity
                key={day.value}
                style={[styles.dayChip, selected && styles.dayChipSelected]}
                onPress={() => toggleDay(day.value)}
                activeOpacity={0.8}
              >
                <Text style={[styles.dayChipText, selected && styles.dayChipTextSelected]}>
                  {day.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.dayHint}>
          {allDays ? 'Appears every day' : `Appears on ${selectedDays.sort().map(d => DAYS.find(x => x.value === d)?.label).join(', ')}`}
        </Text>

        {/* Assigned to */}
        <Text style={styles.label}>Assigned to (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Mike"
          placeholderTextColor="#BBBBBB"
          value={assignedTo}
          onChangeText={setAssignedTo}
          returnKeyType="done"
          onSubmitEditing={handleSave}
        />

        {/* Save */}
        <TouchableOpacity
          style={[styles.saveButton, (!title.trim() || saving) && styles.saveButtonDisabled]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Add Task'}</Text>
        </TouchableOpacity>
      </ScrollView>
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
  dayRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    backgroundColor: Colors.white,
    shadowColor: Colors.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  dayChipSelected: {
    backgroundColor: Colors.choreYellow,
  },
  dayChipText: {
    fontFamily: Typography.header,
    fontSize: 13,
    color: '#888',
  },
  dayChipTextSelected: {
    color: Colors.stroke,
  },
  dayHint: {
    fontFamily: Typography.header,
    fontSize: 12,
    color: '#AAA',
    marginTop: 6,
  },
  saveButton: {
    backgroundColor: Colors.choreYellow,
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
