import React from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';

export default function VictoryModal({
  visible,
  levelId,
  moves,
  optimalMoves,
  difficulty,
  onNextLevel,
  onLevelSelect,
  onRestart
}) {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        {/* Soft styled glassmorphic overlay background */}
        <View style={[StyleSheet.absoluteFill, styles.glassBackdrop]} />

        <LinearGradient
          colors={['rgba(30, 20, 60, 0.9)', 'rgba(10, 7, 25, 0.95)']}
          style={[styles.modalCard, SHADOWS.glass]}
        >
          {/* Glowing Neon Icon Header */}
          <View style={[styles.trophyGlow, SHADOWS.neon(COLORS.accentSecondary)]}>
            <LinearGradient
              colors={[COLORS.accentPrimary, COLORS.accentSecondary]}
              style={styles.trophyGradient}
            >
              <Ionicons name="trophy" size={40} color="#FFF" />
            </LinearGradient>
          </View>

          <Text style={styles.title}>VICTORY!</Text>
          <Text style={styles.subtitle}>Level {levelId} Cleared</Text>

          {/* Badge */}
          <View style={[styles.badge, { backgroundColor: COLORS.glassBg }]}>
            <Text style={styles.badgeText}>{difficulty.toUpperCase()}</Text>
          </View>

          {/* Stats Section */}
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>MOVES</Text>
              <Text style={styles.statValue}>{moves}</Text>
            </View>
            
            <View style={styles.statDivider} />

            <View style={styles.statBox}>
              <Text style={styles.statLabel}>TARGET</Text>
              <Text style={styles.statValue}>{optimalMoves || '--'}</Text>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={onNextLevel} activeOpacity={0.8} style={styles.primaryBtnTouchable}>
              <LinearGradient
                colors={[COLORS.accentPrimary, COLORS.accentSecondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>NEXT LEVEL</Text>
                <Ionicons name="arrow-forward" size={20} color="#FFF" style={styles.btnIcon} />
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.secondaryRow}>
              <TouchableOpacity
                onPress={onRestart}
                activeOpacity={0.7}
                style={[styles.secondaryBtn, { marginRight: 10 }]}
              >
                <Ionicons name="refresh" size={18} color={COLORS.glassText} />
                <Text style={styles.secondaryBtnText}>Replay</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onLevelSelect}
                activeOpacity={0.7}
                style={styles.secondaryBtn}
              >
                <Ionicons name="grid" size={18} color={COLORS.glassText} />
                <Text style={styles.secondaryBtnText}>Levels</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  glassBackdrop: {
    backgroundColor: 'rgba(5, 3, 15, 0.85)',
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: COLORS.glassBorder,
    padding: 30,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  trophyGlow: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    marginTop: -10,
    marginBottom: 20,
  },
  trophyGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'System',
    fontSize: FONTS.size.giant,
    fontWeight: FONTS.weight.bold,
    color: '#FFF',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(124, 77, 255, 0.6)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontFamily: 'System',
    fontSize: FONTS.size.lg,
    color: COLORS.accentSecondary,
    fontWeight: FONTS.weight.medium,
    marginTop: 2,
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginBottom: 24,
  },
  badgeText: {
    color: COLORS.glassTextSecondary,
    fontSize: FONTS.size.xs,
    fontWeight: FONTS.weight.bold,
    letterSpacing: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 15,
    marginBottom: 30,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: FONTS.size.xs,
    color: COLORS.glassTextSecondary,
    fontWeight: FONTS.weight.regular,
    letterSpacing: 1,
  },
  statValue: {
    fontSize: FONTS.size.xl,
    color: '#FFF',
    fontWeight: FONTS.weight.bold,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  primaryBtnTouchable: {
    width: '100%',
    marginBottom: 12,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFF',
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.bold,
    letterSpacing: 1.5,
  },
  btnIcon: {
    marginLeft: 8,
  },
  secondaryRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.glassBg,
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
  },
  secondaryBtnText: {
    color: COLORS.glassText,
    fontWeight: FONTS.weight.medium,
    marginLeft: 6,
    fontSize: FONTS.size.sm,
  }
});
