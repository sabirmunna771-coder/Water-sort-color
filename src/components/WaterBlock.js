import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withTiming, 
  withRepeat,
  withSequence,
  withDelay
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

export const BLOCK_HEIGHT = 45; // Height of each water unit in dp

export default function WaterBlock({ color, isBottom, isTop, animatePour = false, isShrinking = false }) {
  // Shared value for animating block height (e.g. when entering or shrinking)
  const heightVal = useSharedValue(animatePour && !isShrinking ? 0 : BLOCK_HEIGHT);
  const opacityVal = useSharedValue(animatePour && !isShrinking ? 0 : 1);

  // Micro-bubble floating animations
  const bubble1Y = useSharedValue(30);
  const bubble2Y = useSharedValue(25);

  useEffect(() => {
    // Animate height when pouring
    if (animatePour) {
      if (isShrinking) {
        heightVal.value = withTiming(0, { duration: 350 });
        opacityVal.value = withTiming(0, { duration: 300 });
      } else {
        heightVal.value = withTiming(BLOCK_HEIGHT, { duration: 400 });
        opacityVal.value = withTiming(1, { duration: 350 });
      }
    } else {
      heightVal.value = BLOCK_HEIGHT;
      opacityVal.value = 1;
    }

    // Gentle bubbling loop
    bubble1Y.value = withRepeat(
      withSequence(
        withTiming(5, { duration: 2500 }),
        withTiming(30, { duration: 0 })
      ),
      -1,
      false
    );

    // Stagger second bubble
    bubble2Y.value = withDelay(
      800,
      withRepeat(
        withSequence(
          withTiming(5, { duration: 3000 }),
          withTiming(25, { duration: 0 })
        ),
        -1,
        false
      )
    );
  }, [animatePour, isShrinking]);

  // Animated styles for height and opacity
  const animatedBlockStyle = useAnimatedStyle(() => {
    return {
      height: heightVal.value,
      opacity: opacityVal.value,
    };
  });

  const bubble1Style = useAnimatedStyle(() => ({
    transform: [{ translateY: bubble1Y.value }],
  }));

  const bubble2Style = useAnimatedStyle(() => ({
    transform: [{ translateY: bubble2Y.value }],
  }));

  const gradientColors = COLORS.waterGradients[color] || ['#90A4AE', '#37474F'];

  // Apply conditional border radii depending on position in the tube
  const blockBorderRadius = {
    borderBottomLeftRadius: isBottom ? 18 : 0,
    borderBottomRightRadius: isBottom ? 18 : 0,
    borderTopLeftRadius: isTop ? 4 : 0,
    borderTopRightRadius: isTop ? 4 : 0,
  };

  return (
    <Animated.View style={[styles.container, animatedBlockStyle]}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={[styles.gradient, blockBorderRadius]}
      >
        {/* Lighter highlight overlay at the top to simulate the meniscus surface curve */}
        {isTop && (
          <View style={styles.meniscusHighlight} />
        )}

        {/* Dynamic Micro-Bubbles */}
        <Animated.View style={[styles.bubble, styles.bubbleSizeSmall, { left: '25%' }, bubble1Style]} />
        <Animated.View style={[styles.bubble, styles.bubbleSizeTiny, { left: '70%' }, bubble2Style]} />

        {/* Inner glow reflection to give 3D tube volume */}
        <View style={styles.innerGlow} />
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    width: '100%',
    position: 'relative',
  },
  meniscusHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  bubble: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    borderRadius: 99,
  },
  bubbleSizeSmall: {
    width: 3,
    height: 3,
  },
  bubbleSizeTiny: {
    width: 2,
    height: 2,
  },
  innerGlow: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '8%',
    width: '15%',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  }
});
