import React from 'react';
import { StyleSheet, Text, Pressable, View } from 'react-native';
import { MotiView } from 'moti';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Colors, Typography, Borders, Shadows } from '../constants/theme';
import type { PostItType } from '../types';

const postItColors: Record<PostItType, string> = {
  chore: Colors.choreYellow,
  shopping: Colors.shoppingPink,
  project: Colors.projectBlue,
};

const STRIKE_WIDTH = 112; // fixed width for the strikethrough bar

interface PostItProps {
  type: PostItType;
  title: string;
  isComplete?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  rotation?: number;
  index?: number;
}

export function PostIt({
  type,
  title,
  isComplete = false,
  onPress,
  onLongPress,
  rotation = 0,
  index = 0,
}: PostItProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotation}deg` }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.93, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
  };

  return (
    <MotiView
      from={{ scale: 0.6, opacity: 0, translateY: -20 }}
      animate={{ scale: 1, opacity: 1, translateY: 0 }}
      transition={{
        type: 'spring',
        damping: 14,
        stiffness: 160,
        delay: index * 60,
      }}
      style={styles.wrapper}
    >
      <Animated.View
        style={[
          styles.container,
          { backgroundColor: postItColors[type] },
          animatedStyle,
        ]}
      >
        <Pressable
          onPress={onPress}
          onLongPress={onLongPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={styles.inner}
        >
          {/* Tape strip */}
          <View style={styles.tape} />

          <Text
            style={[styles.title, isComplete && styles.titleComplete]}
            numberOfLines={4}
          >
            {title}
          </Text>

          {/* Strikethrough — overflow hidden + translateX reveal */}
          <View style={styles.strikethroughTrack}>
            <MotiView
              animate={{ translateX: isComplete ? 0 : -STRIKE_WIDTH }}
              transition={{ type: 'spring', damping: 18, stiffness: 180 }}
              style={styles.strikethrough}
            />
          </View>
        </Pressable>
      </Animated.View>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    margin: 8,
  },
  container: {
    width: 148,
    minHeight: 148,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: 6,
    ...Shadows.postIt,
  },
  inner: {
    flex: 1,
    padding: 14,
    paddingTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 148,
  },
  tape: {
    position: 'absolute',
    top: -8,
    width: 52,
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderWidth: 1.5,
    borderColor: 'rgba(30,30,30,0.25)',
    borderRadius: 2,
    alignSelf: 'center',
  },
  title: {
    fontFamily: Typography.body,
    fontSize: 15,
    color: Colors.stroke,
    textAlign: 'center',
    lineHeight: 22,
  },
  titleComplete: {
    opacity: 0.4,
  },
  strikethroughTrack: {
    position: 'absolute',
    top: 72,
    width: STRIKE_WIDTH,
    height: 5,
    overflow: 'hidden',
    borderRadius: 3,
  },
  strikethrough: {
    width: STRIKE_WIDTH,
    height: 5,
    backgroundColor: Colors.completionRed,
    borderRadius: 3,
  },
});
