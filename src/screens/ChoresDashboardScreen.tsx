import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { useChores } from '../hooks/useChores';
import { Colors, Typography, Borders, Shadows } from '../constants/theme';

const HOUSEHOLD_ID = process.env.EXPO_PUBLIC_HOUSEHOLD_ID ?? '';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function ChoreCard({
  title,
  assignedTo,
  days,
  isComplete,
  index,
  onToggle,
  onDelete,
}: {
  title: string;
  assignedTo: string | null;
  days: number[] | null;
  isComplete: boolean;
  index: number;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const dayLabels = days && days.length > 0
    ? days.sort().map(d => DAY_SHORT[d]).join(' · ')
    : 'Every day';

  return (
    <MotiView
      from={{ opacity: 0, translateX: -20 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: 'spring', damping: 16, stiffness: 160, delay: index * 50 }}
    >
      <Pressable
        style={[styles.choreCard, isComplete && styles.choreCardDone]}
        onPress={onToggle}
        onLongPress={onDelete}
      >
        {/* Tick circle */}
        <View style={[styles.tick, isComplete && styles.tickDone]}>
          {isComplete && <Ionicons name="checkmark" size={16} color={Colors.white} />}
        </View>

        <View style={styles.choreText}>
          <Text style={[styles.choreTitle, isComplete && styles.choreTitleDone]} numberOfLines={1}>
            {title}
          </Text>
          <View style={styles.choreMeta}>
            {assignedTo ? (
              <Text style={styles.choreMetaText}>{assignedTo}</Text>
            ) : null}
            <Text style={[styles.choreMetaText, assignedTo ? styles.choreMetaDot : null]}>
              {dayLabels}
            </Text>
          </View>
        </View>
      </Pressable>
    </MotiView>
  );
}

export function ChoresDashboardScreen() {
  const router = useRouter();
  const { todaysChores, loading, toggle, remove } = useChores(HOUSEHOLD_ID);

  const now = new Date();
  const dayName = DAY_NAMES[now.getDay()];
  const dateStr = `${now.getDate()} ${MONTH_NAMES[now.getMonth()]}`;

  const incomplete = todaysChores.filter(c => !c.is_complete);
  const complete = todaysChores.filter(c => c.is_complete);
  const total = todaysChores.length;
  const doneCount = complete.length;
  const progress = total > 0 ? doneCount / total : 0;

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete task?', `"${title}"`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove(id) },
    ]);
  };

  return (
    <View style={styles.screen}>
      {/* Date header */}
      <View style={styles.dateHeader}>
        <View>
          <Text style={styles.dayName}>{dayName}</Text>
          <Text style={styles.dateStr}>{dateStr}</Text>
        </View>
        {total > 0 && (
          <View style={styles.progressBadge}>
            <Text style={styles.progressText}>{doneCount}/{total}</Text>
          </View>
        )}
      </View>

      {/* Progress bar */}
      {total > 0 && (
        <View style={styles.progressTrack}>
          <MotiView
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: 'spring', damping: 18, stiffness: 120 }}
            style={styles.progressFill}
          />
        </View>
      )}

      {loading ? (
        <ActivityIndicator size="large" color={Colors.stroke} style={{ marginTop: 40 }} />
      ) : todaysChores.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="sunny-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyText}>{'Nothing scheduled today.\nEnjoy your day!'}</Text>
        </View>
      ) : (
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {incomplete.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>To do</Text>
              {incomplete.map((chore, i) => (
                <ChoreCard
                  key={chore.id}
                  title={chore.title}
                  assignedTo={chore.assigned_to}
                  days={chore.days}
                  isComplete={false}
                  index={i}
                  onToggle={() => toggle(chore.id, true)}
                  onDelete={() => handleDelete(chore.id, chore.title)}
                />
              ))}
            </>
          )}
          {complete.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Done</Text>
              {complete.map((chore, i) => (
                <ChoreCard
                  key={chore.id}
                  title={chore.title}
                  assignedTo={chore.assigned_to}
                  days={chore.days}
                  isComplete
                  index={i}
                  onToggle={() => toggle(chore.id, false)}
                  onDelete={() => handleDelete(chore.id, chore.title)}
                />
              ))}
            </>
          )}
          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-chore')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color={Colors.stroke} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.fridgeEnamel,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 12,
  },
  dayName: {
    fontFamily: Typography.header,
    fontSize: 28,
    color: Colors.stroke,
  },
  dateStr: {
    fontFamily: Typography.header,
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  progressBadge: {
    backgroundColor: Colors.choreYellow,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    shadowColor: Colors.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  progressText: {
    fontFamily: Typography.header,
    fontSize: 15,
    color: Colors.stroke,
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: Colors.stroke,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.choreYellow,
    borderRadius: 4,
  },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingTop: 4 },
  sectionLabel: {
    fontFamily: Typography.header,
    fontSize: 12,
    color: '#AAA',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  choreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.white,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    borderRadius: 14,
    padding: 14,
    marginVertical: 5,
    shadowColor: Colors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 5,
  },
  choreCardDone: {
    opacity: 0.55,
  },
  tick: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickDone: {
    backgroundColor: Colors.stroke,
  },
  choreText: { flex: 1 },
  choreTitle: {
    fontFamily: Typography.body,
    fontSize: 16,
    color: Colors.stroke,
  },
  choreTitleDone: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  choreMeta: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 3,
  },
  choreMetaText: {
    fontFamily: Typography.header,
    fontSize: 11,
    color: '#AAA',
  },
  choreMetaDot: {
    marginLeft: 4,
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
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.choreYellow,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 8,
  },
});
