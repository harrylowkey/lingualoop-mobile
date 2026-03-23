# Review Card — 3D Flip Animation

## Implementation with react-native-reanimated v3

```typescript
// src/components/ReviewCard.tsx
import Animated, {
  useSharedValue, useAnimatedStyle,
  withTiming, interpolate, Extrapolation
} from 'react-native-reanimated';

export function ReviewCard({ word, snippet, translation, example, onResult }) {
  const rotation = useSharedValue(0); // 0 = front, 1 = back
  const isFlipped = useSharedValue(false);

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${interpolate(rotation.value, [0, 1], [0, 180], Extrapolation.CLAMP)}deg` }],
    backfaceVisibility: 'hidden',
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${interpolate(rotation.value, [0, 1], [180, 360], Extrapolation.CLAMP)}deg` }],
    backfaceVisibility: 'hidden',
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  }));

  function flip() {
    if (!isFlipped.value) {
      rotation.value = withTiming(1, { duration: 400 });
      isFlipped.value = true;
    }
  }

  return (
    <Pressable onPress={flip} style={styles.container}>
      {/* Front */}
      <Animated.View style={[styles.card, frontStyle]}>
        <Text style={styles.word}>{word}</Text>
        <Text style={styles.snippet}>{snippet}</Text>
      </Animated.View>

      {/* Back */}
      <Animated.View style={[styles.card, backStyle]}>
        <Text style={styles.translation}>{translation}</Text>
        <Text style={styles.example}>{example}</Text>
        <View style={styles.buttons}>
          <Pressable onPress={() => onResult('hard')} style={styles.hardBtn}>
            <Text>Hard</Text>
          </Pressable>
          <Pressable onPress={() => onResult('easy')} style={styles.easyBtn}>
            <Text>Easy</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Pressable>
  );
}
```

## Rules

- Easy / Hard buttons only appear on the back face — never visible before flip
- Swipe up gesture = skip (use `react-native-gesture-handler` PanGestureHandler)
- Card should NOT be re-flippable back to front once flipped (one-way)
- Buttons trigger `onResult` which calls `POST /review/:id/result` and advances to next card
