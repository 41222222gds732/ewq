import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, runOnJS } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type PremiumBottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  height?: number;
};

export function PremiumBottomSheet({ visible, onClose, children, height = 360 }: PremiumBottomSheetProps) {
  const translateY = useSharedValue(height);
  const opacity = useSharedValue(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { damping: 20, stiffness: 220 });
      opacity.value = withTiming(1, { duration: 220 });
    } else {
      translateY.value = withSpring(height, { damping: 20, stiffness: 220 });
      opacity.value = withTiming(0, { duration: 180 });
    }
  }, [height, opacity, translateY, visible]);

  const pan = useMemo(() =>
    Gesture.Pan()
      .onUpdate((event) => {
        if (event.translationY > 0) {
          translateY.value = event.translationY;
          opacity.value = Math.max(0, 1 - event.translationY / height);
        }
      })
      .onEnd((event) => {
        if (event.translationY > height * 0.25 || event.velocityY > 600) {
          translateY.value = withSpring(height, { damping: 20, stiffness: 220 });
          opacity.value = withTiming(0, { duration: 180 });
          runOnJS(onClose)();
        } else {
          translateY.value = withSpring(0, { damping: 20, stiffness: 220 });
          opacity.value = withTiming(1, { duration: 220 });
        }
      }),
    [height, opacity, onClose, translateY]
  );

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!visible) {
    return null;
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.overlay, overlayStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.sheet, { height: height + insets.bottom, paddingBottom: insets.bottom + 12 }, sheetStyle]}>
          <View style={styles.handle} />
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#111827',
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  handle: {
    width: 46,
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignSelf: 'center',
    marginBottom: 12,
  },
});
