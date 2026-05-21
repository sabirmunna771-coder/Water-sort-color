import React, { useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, BackHandler } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withRepeat, 
  withSequence, 
  withTiming,
  withSpring
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

export default function HomeScreen({
  onPlayPress,
  onLevelSelectPress,
  soundEnabled,
  hapticsEnabled,
  onToggleSound,
  onToggleHaptics,
  highestUnlockedLevel
}) {
  // Splash animations
  const logoScale = useSharedValue(0.9);
  const logoFloatY = useSharedValue(0);
  const playButtonScale = useSharedValue(1);

  useEffect(() => {
    // Elegant pulsing logo scale
    logoScale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 2500 }),
        withTiming(0.98, { duration: 2500 })
      ),
      -1,
      true
    );

    // Floating flask graphic animation
    logoFloatY.value = withRepeat(
      withSequence(
        withTiming(-12, { duration: 2000 }),
        withTiming(8, { duration: 2000 })
      ),
      -1,
      true
    );

    // Pulse play button
    playButtonScale.value = withRepeat(
      withSequence(
        withTiming(1.03, { duration: 1000 }),
        withTiming(0.97, { duration: 1000 })
      ),
      -1,
      true
    );
  }, []);

  const animatedLogoStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: logoScale.value },
      { translateY: logoFloatY.value }
    ]
  }));

  const animatedPlayStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playButtonScale.value }]
  }));

  const triggerHapticFeedback = () => {
    if (hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
  };

  const handlePlay = () => {
    triggerHapticFeedback();
    onPlayPress();
  };

  const handleLevels = () => {
    triggerHapticFeedback();
    onLevelSelectPress();
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={COLORS.bgGradient}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative ambient background glows */}
      <View style={[styles.ambientGlow, styles.glowBlue]} />
      <View style={[styles.ambientGlow, styles.glowPurple]} />

      <View style={styles.contentContainer}>
        {/* Floating Beaker Logo */}
        <Animated.View style={[styles.beakerGraphicContainer, animatedLogoStyle]}>
          <LinearGradient
            colors={['rgba(255,255,255,0.03)', 'rgba(255,255,255,0.06)']}
            style={styles.beakerGraphic}
          >
            {/* Lids */}
            <View style={styles.beakerRim} />
            <View style={styles.beakerNeck} />
            
            {/* Liquid layers inside splash flask */}
            <View style={styles.liquidStack}>
              <LinearGradient colors={COLORS.waterGradients.purple} style={[styles.liquidLayer, { height: 25, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }]} />
              <LinearGradient colors={COLORS.waterGradients.blue} style={[styles.liquidLayer, { height: 20 }]} />
              <LinearGradient colors={COLORS.waterGradients.green} style={[styles.liquidLayer, { height: 18 }]} />
              <LinearGradient colors={COLORS.waterGradients.red} style={[styles.liquidLayer, { height: 15 }]} />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Text Logo */}
        <View style={styles.logoTextContainer}>
          <Text style={styles.logoTitleMain}>WATER</Text>
          <Text style={styles.logoTitleSub}>COLOR SORT</Text>
        </View>

        {/* Level Stats */}
        <Text style={styles.statsText}>
          PROGRESS: LEVEL {highestUnlockedLevel}
        </Text>

        {/* Buttons */}
        <View style={styles.menuButtons}>
          <Animated.View style={animatedPlayStyle}>
            <TouchableOpacity onPress={handlePlay} activeOpacity={0.85}>
              <LinearGradient
                colors={[COLORS.accentPrimary, COLORS.accentSecondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.playBtn, SHADOWS.neon(COLORS.accentPrimary)]}
              >
                <Ionicons name="play" size={26} color="#FFF" style={styles.playIcon} />
                <Text style={styles.playBtnText}>PLAY GAME</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            onPress={handleLevels}
            activeOpacity={0.7}
            style={[styles.levelsBtn, { marginTop: 20 }]}
          >
            <Ionicons name="grid" size={20} color={COLORS.glassText} style={{ marginRight: 10 }} />
            <Text style={styles.levelsBtnText}>LEVEL SELECT</Text>
          </TouchableOpacity>
        </View>

        {/* Settings Footer */}
        <View style={styles.settingsFooter}>
          <TouchableOpacity 
            style={[styles.settingToggle, soundEnabled && styles.settingToggleActive]} 
            onPress={() => {
              triggerHapticFeedback();
              onToggleSound();
            }}
          >
            <Ionicons 
              name={soundEnabled ? "volume-high" : "volume-mute"} 
              size={20} 
              color={soundEnabled ? COLORS.accentSecondary : COLORS.glassTextSecondary} 
            />
            <Text style={[styles.settingText, soundEnabled && styles.settingTextActive]}>
              {soundEnabled ? "Sound ON" : "Muted"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.settingToggle, hapticsEnabled && styles.settingToggleActive]} 
            onPress={() => {
              // Trigger explicit test haptic when turning haptics back ON
              if (!hapticsEnabled) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              }
              onToggleHaptics();
            }}
          >
            <Ionicons 
              name={hapticsEnabled ? "phone-portrait" : "phone-portrait-outline"} 
              size={20} 
              color={hapticsEnabled ? COLORS.accentSecondary : COLORS.glassTextSecondary} 
            />
            <Text style={[styles.settingText, hapticsEnabled && styles.settingTextActive]}>
              {hapticsEnabled ? "Haptic ON" : "Haptic OFF"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingVertical: 40,
    paddingHorizontal: 24,
    zIndex: 10,
  },
  ambientGlow: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.15,
  },
  glowBlue: {
    width: 250,
    height: 250,
    top: '15%',
    left: '-20%',
    backgroundColor: COLORS.accentSecondary,
  },
  glowPurple: {
    width: 300,
    height: 300,
    bottom: '20%',
    right: '-30%',
    backgroundColor: COLORS.accentPrimary,
  },
  beakerGraphicContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 15,
  },
  beakerGraphic: {
    width: 60,
    height: 120,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    justifyContent: 'flex-end',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  beakerRim: {
    position: 'absolute',
    top: 4,
    width: 46,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  beakerNeck: {
    position: 'absolute',
    top: 8,
    width: 30,
    height: 20,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  liquidStack: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  liquidLayer: {
    width: '100%',
    borderTopWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  logoTextContainer: {
    alignItems: 'center',
  },
  logoTitleMain: {
    fontSize: 54,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 4,
    textShadowColor: 'rgba(124, 77, 255, 0.8)',
    textShadowOffset: { width: 0, height: 6 },
    textShadowRadius: 15,
  },
  logoTitleSub: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.accentSecondary,
    letterSpacing: 6,
    marginTop: -4,
  },
  statsText: {
    fontSize: FONTS.size.sm,
    color: COLORS.glassTextSecondary,
    fontWeight: FONTS.weight.bold,
    letterSpacing: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  menuButtons: {
    width: '100%',
    paddingHorizontal: 20,
  },
  playBtn: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    marginRight: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  playBtnText: {
    color: '#FFF',
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    letterSpacing: 2,
  },
  levelsBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 18,
    backgroundColor: COLORS.glassBg,
    borderColor: COLORS.glassBorder,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelsBtnText: {
    color: COLORS.glassText,
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.bold,
    letterSpacing: 1.5,
  },
  settingsFooter: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  settingToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flex: 0.46,
    justifyContent: 'center',
  },
  settingToggleActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(0, 229, 255, 0.2)',
  },
  settingText: {
    color: COLORS.glassTextSecondary,
    fontSize: FONTS.size.sm,
    marginLeft: 6,
    fontWeight: FONTS.weight.medium,
  },
  settingTextActive: {
    color: '#FFF',
  }
});
