import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  Dimensions 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';
import { LEVELS } from '../constants/levels';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 64 - 15) / 2; // Symmetrical grid layouts

export default function LevelSelectScreen({
  highestUnlockedLevel = 1,
  completedLevels = [], // Array of completed level IDs
  onLevelSelect,
  onBackPress,
  hapticsEnabled
}) {
  const triggerHaptic = () => {
    if (hapticsEnabled) {
      import('expo-haptics').then(Haptics => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      });
    }
  };

  const handleLevelCardPress = (levelId) => {
    if (levelId > highestUnlockedLevel) return; // Locked
    triggerHaptic();
    onLevelSelect(levelId);
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <LinearGradient
        colors={COLORS.bgGradient}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBackPress}
          activeOpacity={0.7}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.title}>CHOOSE LEVEL</Text>
        <View style={{ width: 44 }} /> {/* Symmetrical spacer */}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {LEVELS.map((level) => {
            const isLocked = level.id > highestUnlockedLevel;
            const isCompleted = completedLevels.includes(level.id);
            const isCurrent = level.id === highestUnlockedLevel;

            let diffColor = COLORS.glassTextSecondary;
            if (level.difficulty === 'Easy') diffColor = COLORS.successGreen;
            else if (level.difficulty === 'Medium') diffColor = COLORS.accentSecondary;
            else if (level.difficulty === 'Hard' || level.difficulty === 'Expert') diffColor = COLORS.accentWarning;

            return (
              <TouchableOpacity
                key={level.id}
                onPress={() => handleLevelCardPress(level.id)}
                activeOpacity={isLocked ? 1.0 : 0.75}
                disabled={isLocked}
                style={[
                  styles.card,
                  isLocked && styles.cardLocked,
                  isCurrent && styles.cardCurrent,
                  isCurrent && SHADOWS.neon(COLORS.accentPrimary),
                ]}
              >
                {isLocked ? (
                  // Locked Overlay
                  <View style={styles.lockedContainer}>
                    <Ionicons name="lock-closed" size={32} color="rgba(255, 255, 255, 0.25)" />
                    <Text style={styles.lockedNum}>{level.id}</Text>
                  </View>
                ) : (
                  // Active / Completed Card Content
                  <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                      <Text style={[styles.diffBadge, { color: diffColor }]}>
                        {level.difficulty.toUpperCase()}
                      </Text>
                      {isCompleted && (
                        <View style={styles.completedBadge}>
                          <Ionicons name="checkmark-circle" size={18} color={COLORS.successGreen} />
                        </View>
                      )}
                    </View>

                    <Text style={styles.levelNum}>LEVEL {level.id}</Text>
                    
                    <Text style={styles.movesLabel}>
                      Optimal: {level.optimalMoves} moves
                    </Text>

                    {/* Symmetrical glowing bottom border line for the active level */}
                    {isCurrent && (
                      <LinearGradient
                        colors={[COLORS.accentPrimary, COLORS.accentSecondary]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.currentIndicator}
                      />
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.glassBg,
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    color: '#FFF',
    letterSpacing: 2,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: CARD_SIZE,
    height: CARD_SIZE - 10,
    backgroundColor: COLORS.glassBg,
    borderColor: COLORS.glassBorder,
    borderWidth: 1.5,
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  cardLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
  },
  cardCurrent: {
    borderColor: COLORS.accentPrimary,
    backgroundColor: 'rgba(124, 77, 255, 0.04)',
  },
  cardContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  diffBadge: {
    fontSize: 9,
    fontWeight: FONTS.weight.bold,
    letterSpacing: 0.8,
  },
  completedBadge: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  levelNum: {
    fontSize: FONTS.size.xl,
    fontWeight: FONTS.weight.bold,
    color: '#FFF',
    marginVertical: 4,
  },
  movesLabel: {
    fontSize: FONTS.size.xs,
    color: COLORS.glassTextSecondary,
  },
  lockedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.7,
  },
  lockedNum: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    color: COLORS.glassTextSecondary,
    marginTop: 6,
  },
  currentIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
  }
});
