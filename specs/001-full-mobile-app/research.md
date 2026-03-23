# Research: LinguaLoop Complete Mobile App

**Branch**: `001-full-mobile-app` | **Date**: 2026-03-23

## Technology Decisions

### 1. Bottom Sheet Library for Enrichment Panel

**Decision**: Use `@gorhom/bottom-sheet` v4
**Rationale**: The most mature React Native bottom sheet library with Reanimated v3 support, gesture handler integration, and Expo compatibility. Supports snap points, scrollable content, and backdrop.
**Alternatives considered**:
- `react-native-modal`: Not a true bottom sheet, no gesture-driven dismiss
- Custom implementation: Unnecessary complexity (violates Principle VI)
- `@expo/bottom-sheet`: Does not exist as a standalone Expo module

### 2. Swipe Card Gesture Handling

**Decision**: Use `react-native-gesture-handler` PanGestureHandler + `react-native-reanimated` for swipe-to-save/skip feed cards
**Rationale**: Already required by Expo and Reanimated. PanGestureHandler provides smooth, interruptible gestures running on the native thread. No additional dependency needed.
**Alternatives considered**:
- `react-native-deck-swiper`: Abandoned, last updated 2021, RN compatibility issues
- `react-native-swipe-cards`: Same issues, not maintained
- Custom Animated API: Violates constitution (Principle III — must use Reanimated)

### 3. Chart Library for Profile Stats

**Decision**: Use `react-native-svg` + manual bar chart rendering (7 bars for weekly stats)
**Rationale**: The weekly bar chart is a simple 7-bar visualization. A full charting library (Victory, react-native-chart-kit) adds 200KB+ bundle size for a single chart. 7 styled `<Rect>` elements with `react-native-svg` is sufficient and keeps the bundle lean (Principle VI).
**Alternatives considered**:
- `victory-native`: Heavy, pulls in d3, excessive for 7 bars
- `react-native-chart-kit`: Unmaintained, wrapper around react-native-svg anyway
- `react-native-gifted-charts`: Overkill for single use case

### 4. Toast/Notification for "Already Saved" Feedback

**Decision**: Use `react-native-toast-message`
**Rationale**: Lightweight, customizable toast library that works with Expo. Needed for "Already saved" duplicate feedback, error toasts on 5xx, and general in-app notifications. Does not require native module linking.
**Alternatives considered**:
- `expo-haptics` + custom View: Only provides haptic, not visual feedback
- Alert.alert: Blocks UI, bad UX for a quick feedback toast
- Custom toast implementation: Unnecessary (Principle VI)

### 5. Skeleton Loader for Enrichment Panel

**Decision**: Use `moti/skeleton` (from Moti library, built on Reanimated)
**Rationale**: Moti is built on Reanimated v3 (already a dependency), so skeleton animations run on the UI thread. Lightweight, no additional native dependency.
**Alternatives considered**:
- `react-native-skeleton-placeholder`: Uses old Animated API (violates Principle III)
- Custom shimmer with Reanimated: Unnecessary when Moti provides it (Principle VI)
- `react-content-loader`: Web-focused, poor RN support

### 6. Offline Detection & Mutation Queue

**Decision**: Use `@react-native-community/netinfo` for connectivity detection + TanStack Query's built-in `onlineManager` for mutation queue
**Rationale**: TanStack Query v5 has built-in online/offline support via `onlineManager`. Paused mutations are automatically retried when the app goes back online. NetInfo provides the connectivity signal. No custom queue implementation needed.
**Alternatives considered**:
- Custom mutation queue with mmkv persistence: Over-engineering for v1 (Principle VI)
- `expo-network`: Less granular than NetInfo, doesn't distinguish connectivity types

### 7. Confetti Animation for "All Caught Up" State

**Decision**: Use `react-native-confetti-cannon`
**Rationale**: Simple, lightweight library for one-time confetti burst. Works with Expo, no native linking. Used only on the review empty state.
**Alternatives considered**:
- Lottie animation: Requires `lottie-react-native` + finding/creating an animation file
- Custom Reanimated particles: Complex for a non-essential visual effect (Principle VI)

### 8. Image Generation for Share Streak

**Decision**: Use `react-native-view-shot` to capture the streak card as an image, then `expo-sharing` for the native share sheet
**Rationale**: `react-native-view-shot` captures any React Native view as an image. Combined with `expo-sharing`, it provides the full share flow. Both are Expo-compatible.
**Alternatives considered**:
- `expo-print` + WebView: Overly complex for a simple image card
- Server-side image generation: Adds API dependency for a client-only feature

## No NEEDS CLARIFICATION Items

All technology choices are resolved. The stack is fully defined in the constitution and CLAUDE.md. No unknowns remain.
