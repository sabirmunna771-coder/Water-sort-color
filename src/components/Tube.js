import React, { useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, Pressable } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withTiming, 
  withSequence,
  withRepeat,
  interpolateColor
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, SHADOWS } from '../constants/theme';
import WaterBlock, { BLOCK_HEIGHT } from './WaterBlock';

const TUBE_HEIGHT = 185;
const TUBE_WIDTH = 52;
const MAX_UNITS = 4;

export default function Tube({ 
  id,
  tubeData = [], 
  isSelected = false, 
  onPress,
  // Reanimated shared values passed from parent for pouring animations
  animTranslateX,
  animTranslateY,
  animRotate,
  activePourFromId,
  activePourToId,
  pourColor,
  pourAmount
}) {
  // Local float translation for standard hover selection
  const hoverY = useSharedValue(0);
  const glowOpacity = useSharedValue(0);

  // Trigger floating and glow when selected
  useEffect(() => {
    if (isSelected) {
      hoverY.value = withSpring(-22, { damping: 12, stiffness: 100 });
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 800 }),
          withTiming(0.4, { duration: 800 })
        ),
        -1,
        true
      );
      // Trigger subtle haptic on select
      Haptics.selectionAsync().catch(() => {});
    } else {
      hoverY.value = withSpring(0, { damping: 15, stiffness: 90 });
      glowOpacity.value = withTiming(0, { duration: 200 });
    }
  }, [isSelected]);

  // Combine parent pouring animations + local hover selection
  const animatedTubeStyle = useAnimatedStyle(() => {
    // If parent animations are provided, use them
    const tx = animTranslateX ? animTranslateX.value : 0;
    const ty = animTranslateY ? animTranslateY.value : 0;
    const r = animRotate ? animRotate.value : 0;
    
    return {
      transform: [
        { translateX: tx },
        // Add hover offset to the translation Y
        { translateY: ty + hoverY.value },
        { rotate: `${r}deg` }
      ],
      zIndex: isSelected || activePourFromId === id ? 99 : 1,
    };
  });

  const animatedGlowStyle = useAnimatedStyle(() => {
    return {
      opacity: glowOpacity.value,
      borderColor: COLORS.accentSecondary,
    };
  });

  return (
    <Pressable onPress={() => onPress && onPress(id)} style={styles.touchable}>
      <Animated.View style={[styles.tubeContainer, animatedTubeStyle]}>
        
        {/* Glass Lip Collar Rim at the top */}
        <View style={styles.glassLip} />

        {/* Dynamic Glow Outline when selected */}
        <Animated.View style={[styles.glowOutline, animatedGlowStyle]} />

        {/* Tube Glass Cylindrical Body */}
        <View style={[styles.glassBody, isSelected && styles.glassBodySelected]}>
          {/* Glass Specular Reflection Highlight Line */}
          <View style={styles.glassReflection} />
          
            <View style={styles.fluidStack}>
              {tubeData.map((color, index) => {
                // Special flags to trigger shrinking/growing pour animations
                const isFromTube = activePourFromId === id;
                // If it is the source tube, any block in the top 'pourAmount' should shrink
                const isTopBlockForShrink = index >= tubeData.length - pourAmount;
                const isBottomBlock = index === 0;

                // Animate pour height changes
                let animatePour = false;
                let isShrinking = false;

                if (isFromTube && isTopBlockForShrink) {
                  // If we are pouring from this tube, top blocks shrink
                  animatePour = true;
                  isShrinking = true;
                }

                return (
                  <WaterBlock
                    key={`${index}-${color}`}
                    color={color}
                    isBottom={isBottomBlock}
                    isTop={index === tubeData.length - 1}
                    animatePour={animatePour}
                    isShrinking={isShrinking}
                  />
                );
              })}

              {/* Fake blocks for pouring in! */}
              {activePourToId === id && pourColor ? Array.from({ length: pourAmount }).map((_, i) => (
                <WaterBlock
                  key={`pouring-block-${i}`}
                  color={pourColor}
                  isBottom={tubeData.length === 0 && i === 0}
                  isTop={i === pourAmount - 1}
                  animatePour={true}
                  isShrinking={false}
                />
              )) : null}
            </View>
        </View>

        {/* Beaker Measurements tick marks */}
        <View style={styles.measurementContainer}>
          <View style={styles.tick} />
          <View style={[styles.tick, { width: 5 }]} />
          <View style={styles.tick} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touchable: {
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  tubeContainer: {
    height: TUBE_HEIGHT,
    width: TUBE_WIDTH,
    position: 'relative',
    alignItems: 'center',
  },
  glassLip: {
    position: 'absolute',
    top: -4,
    width: TUBE_WIDTH + 8,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    zIndex: 10,
  },
  glassBody: {
    flex: 1,
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 2,
    borderTopWidth: 0,
    borderBottomLeftRadius: TUBE_WIDTH / 2,
    borderBottomRightRadius: TUBE_WIDTH / 2,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
  },
  glassBodySelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  glowOutline: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2.5,
    borderTopWidth: 0,
    borderBottomLeftRadius: TUBE_WIDTH / 2,
    borderBottomRightRadius: TUBE_WIDTH / 2,
    zIndex: 5,
    // Add glowing filter shadows
    shadowColor: COLORS.accentSecondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  glassReflection: {
    position: 'absolute',
    top: 5,
    bottom: 15,
    left: 4,
    width: 3.5,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 1.5,
    zIndex: 8,
  },
  fluidStack: {
    width: '100%',
    flexDirection: 'column-reverse', // Bottom-up stack rendering
    justifyContent: 'flex-start',
  },
  measurementContainer: {
    position: 'absolute',
    right: 6,
    top: '30%',
    height: '40%',
    justifyContent: 'space-between',
    zIndex: 6,
    opacity: 0.25,
  },
  tick: {
    width: 3,
    height: 1.5,
    backgroundColor: '#FFFFFF',
  }
});
