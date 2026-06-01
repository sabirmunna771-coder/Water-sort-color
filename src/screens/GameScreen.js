import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  useSharedValue, 
  withTiming, 
  runOnJS 
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, SHADOWS } from '../constants/theme';
import { LEVELS } from '../constants/levels';
import { canPour, getPourDetails, pourWater, checkWinCondition, cloneBoard } from '../utils/gameLogic';
import { recordMove, undoMove } from '../utils/history';
import Board from '../components/Board';
import VictoryModal from '../components/VictoryModal';

// Static allocations for animation shared values (react-safe maximums)
const MAX_SUPPORTED_TUBES = 12;

export default function GameScreen({
  levelId,
  onBackPress,
  onLevelComplete, // callback to save progress and update highestUnlockedLevel
  soundEnabled,
  hapticsEnabled,
  onNextLevelSelect,
  // ─── Audio props from useGameAudio (mounted in App.js) ────────────────────
  isMuted,
  onToggleMute,
  playPourSound,
  playErrorSound,
  playWinSound,
}) {
  // Find current level configurations
  const levelConfig = LEVELS.find(l => l.id === levelId) || LEVELS[0];

  // Game Board States
  const [board, setBoard] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedTubeId, setSelectedTubeId] = useState(null);
  const [movesCount, setMovesCount] = useState(0);
  const [addedExtraTube, setAddedExtraTube] = useState(false);
  const [showVictory, setShowVictory] = useState(false);

  // Pouring Animation states
  const [activePourFromId, setActivePourFromId] = useState(null);
  const [activePourToId, setActivePourToId] = useState(null);
  const [pourColor, setPourColor] = useState(null);
  const [pourAmount, setPourAmount] = useState(0);

  // Lock interactions during pouring transitions
  const isPouringActive = useRef(false);

  // Explicitly allocate hooks to strictly obey the Rules of Hooks.
  const tx0 = useSharedValue(0); const tx1 = useSharedValue(0); const tx2 = useSharedValue(0); const tx3 = useSharedValue(0);
  const tx4 = useSharedValue(0); const tx5 = useSharedValue(0); const tx6 = useSharedValue(0); const tx7 = useSharedValue(0);
  const tx8 = useSharedValue(0); const tx9 = useSharedValue(0); const tx10 = useSharedValue(0); const tx11 = useSharedValue(0);
  const animTranslateXArray = [tx0, tx1, tx2, tx3, tx4, tx5, tx6, tx7, tx8, tx9, tx10, tx11];

  const ty0 = useSharedValue(0); const ty1 = useSharedValue(0); const ty2 = useSharedValue(0); const ty3 = useSharedValue(0);
  const ty4 = useSharedValue(0); const ty5 = useSharedValue(0); const ty6 = useSharedValue(0); const ty7 = useSharedValue(0);
  const ty8 = useSharedValue(0); const ty9 = useSharedValue(0); const ty10 = useSharedValue(0); const ty11 = useSharedValue(0);
  const animTranslateYArray = [ty0, ty1, ty2, ty3, ty4, ty5, ty6, ty7, ty8, ty9, ty10, ty11];

  const r0 = useSharedValue(0); const r1 = useSharedValue(0); const r2 = useSharedValue(0); const r3 = useSharedValue(0);
  const r4 = useSharedValue(0); const r5 = useSharedValue(0); const r6 = useSharedValue(0); const r7 = useSharedValue(0);
  const r8 = useSharedValue(0); const r9 = useSharedValue(0); const r10 = useSharedValue(0); const r11 = useSharedValue(0);
  const animRotateArray = [r0, r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11];

  // Initialize Board State
  useEffect(() => {
    resetLevel();
  }, [levelId]);

  const resetLevel = () => {
    // Stop any animation loops
    isPouringActive.current = false;
    animTranslateXArray.forEach(v => { v.value = 0; });
    animTranslateYArray.forEach(v => { v.value = 0; });
    animRotateArray.forEach(v => { v.value = 0; });

    setBoard(cloneBoard(levelConfig.tubes));
    setHistory([]);
    setSelectedTubeId(null);
    setMovesCount(0);
    setAddedExtraTube(false);
    setShowVictory(false);
    setActivePourFromId(null);
    setActivePourToId(null);
    setPourColor(null);
    setPourAmount(0);

    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
  };

  const triggerHaptic = (style = Haptics.ImpactFeedbackStyle.Medium) => {
    if (hapticsEnabled) {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const triggerVictoryHaptic = () => {
    if (hapticsEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  };

  /**
   * Calculates the exact screen coordinates offset delta between the source and target tubes
   * using symmetrical column offset alignments.
   */
  const getRelativeOffsets = (fromIdx, toIdx) => {
    const total = board.length;
    
    // Symmetrical column mapping identical to Board.js wrapping
    const getTubeGridCoords = (idx) => {
      if (total <= 5) {
        return { row: 0, col: idx, rowLength: total };
      }
      const half = Math.ceil(total / 2);
      if (idx < half) {
        return { row: 0, col: idx, rowLength: half };
      } else {
        return { row: 1, col: idx - half, rowLength: total - half };
      }
    };

    const fromCoords = getTubeGridCoords(fromIdx);
    const toCoords = getTubeGridCoords(toIdx);

    // Calculate grid X pixel positioning offset (each tube takes roughly 68dp horizontally)
    const fromPosX = (fromCoords.col - (fromCoords.rowLength - 1) / 2) * 66;
    const toPosX = (toCoords.col - (toCoords.rowLength - 1) / 2) * 66;

    // Calculate grid Y pixel positioning offset (row height gap of 200dp)
    const fromPosY = fromCoords.row * 195;
    const toPosY = toCoords.row * 195;

    const deltaX_base = toPosX - fromPosX;
    const rotationDirection = deltaX_base >= 0 ? 80 : -80;
    
    // Shift the source tube so its tilted lip aligns with the target tube's center
    const deltaX = deltaX_base - (rotationDirection > 0 ? 95 : -95);
    
    // Hover the center of the source tube far above the target tube so the lips align nicely
    const deltaY = toPosY - fromPosY - 127; 

    return { deltaX, deltaY, rotationDirection };
  };

  const handleTubePress = (tubeIdx) => {
    // Block clicks during fluid transitions
    if (isPouringActive.current || showVictory) return;

    if (selectedTubeId === null) {
      // Step 1: Select source tube
      if (board[tubeIdx].length === 0) {
        // Can't select empty tube
        triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
        return;
      }
      setSelectedTubeId(tubeIdx);
      triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    } else {
      // Step 2: Pour into destination tube
      const fromIdx = selectedTubeId;
      const toIdx = tubeIdx;

      if (fromIdx === toIdx) {
        // Tap same tube -> Deselect
        setSelectedTubeId(null);
        triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
        return;
      }

      if (canPour(board[fromIdx], board[toIdx])) {
        // Execute Pour!
        isPouringActive.current = true;
        
        // Calculate physics translations
        const { deltaX, deltaY, rotationDirection } = getRelativeOffsets(fromIdx, toIdx);
        const { color, amount } = getPourDetails(board[fromIdx], board[toIdx]);

        // Record history snapshot before the pour
        setHistory(recordMove(history, board));

        // Stage 1: Move source tube horizontally and tilt it (200ms)
        animTranslateXArray[fromIdx].value = withTiming(deltaX, { duration: 200 });
        animTranslateYArray[fromIdx].value = withTiming(deltaY, { duration: 200 });
        animRotateArray[fromIdx].value = withTiming(rotationDirection, { duration: 200 });

        // Trigger gentle pour sound + vibration when tube reaches tilt position
        setTimeout(() => {
          if (playPourSound) playPourSound();
          else triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
          
          // Start animating liquid flows state immediately after tilt
          setActivePourFromId(fromIdx);
          setActivePourToId(toIdx);
          setPourColor(color);
          setPourAmount(amount);
        }, 200);

        // Stage 2: Liquid shrinking/growing animation runs internally (takes 250ms)
        // Stage 3: Complete pouring, update React state (after 250ms of pouring)
        setTimeout(() => {
          const { nextFromTube, nextToTube } = pourWater(board[fromIdx], board[toIdx]);
          
          setBoard(prev => {
            const nextBoard = cloneBoard(prev);
            nextBoard[fromIdx] = nextFromTube;
            nextBoard[toIdx] = nextToTube;
            
            // Check win condition on this newly computed state
            const win = checkWinCondition(nextBoard);
            if (win) {
              setTimeout(() => {
                setShowVictory(true);
                // Haptic handled inside playWinSound; call it here
                if (playWinSound) playWinSound();
                else triggerVictoryHaptic();
                onLevelComplete(levelId, movesCount + 1);
              }, 400);
            } else {
              triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
            }
            
            return nextBoard;
          });

          // Reset pouring indices immediately so Tube stops mapping shrink/grow flags
          setActivePourFromId(null);
          setActivePourToId(null);
          setPourColor(null);
          setPourAmount(0);

          // Animate source tube back to original home coordinate (200ms)
          animTranslateXArray[fromIdx].value = withTiming(0, { duration: 200 });
          animTranslateYArray[fromIdx].value = withTiming(0, { duration: 200 });
          animRotateArray[fromIdx].value = withTiming(0, { duration: 200 });

          setSelectedTubeId(null);
          setMovesCount(prev => prev + 1);

          // Release active lock after physics return completes
          setTimeout(() => {
            isPouringActive.current = false;
          }, 210);

        }, 200 + 250);

      } else {
        // Invalid Pour → play error sound; shift selection or deselect
        if (playErrorSound) playErrorSound();
        else triggerHaptic(Haptics.ImpactFeedbackStyle.Light);

        if (board[toIdx].length > 0) {
          setSelectedTubeId(toIdx);
        } else {
          setSelectedTubeId(null);
        }
      }
    }
  };

  const handleUndo = () => {
    if (isPouringActive.current || history.length === 0 || showVictory) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    
    const { nextStack, previousBoard } = undoMove(history);
    if (previousBoard) {
      setBoard(previousBoard);
      setHistory(nextStack);
      setMovesCount(prev => prev - 1);
      setSelectedTubeId(null);
    }
  };

  const handleAddTube = () => {
    if (isPouringActive.current || addedExtraTube || showVictory) return;
    
    if (board.length >= MAX_SUPPORTED_TUBES) {
      Alert.alert("Limit Reached", "You cannot add any more tubes.");
      return;
    }

    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    
    // Save history snapshot before adding the tube so we can undo this powerup
    setHistory(recordMove(history, board));

    setBoard(prev => [...cloneBoard(prev), []]); // Add new empty tube array
    setAddedExtraTube(true);
  };

  const handleNextLevel = () => {
    setShowVictory(false);
    onNextLevelSelect();
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <LinearGradient
        colors={COLORS.bgGradient}
        style={StyleSheet.absoluteFill}
      />

      {/* Header Panel */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBackPress} activeOpacity={0.7} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#FFF" />
        </TouchableOpacity>

        <View style={styles.levelInfo}>
          <Text style={styles.levelTitle}>{levelConfig.name}</Text>
          <Text style={styles.diffText}>{levelConfig.difficulty}</Text>
        </View>

        {/* Right-side header controls: Mute + Reset */}
        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={onToggleMute}
            activeOpacity={0.7}
            style={styles.muteBtn}
            accessibilityLabel={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            <Ionicons
              name={isMuted ? 'volume-mute' : 'volume-high'}
              size={18}
              color={isMuted ? 'rgba(255,255,255,0.35)' : '#FFF'}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={resetLevel} activeOpacity={0.7} style={styles.resetBtn}>
            <Ionicons name="refresh" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Board Grid Panel */}
      <View style={styles.boardContainer}>
        <Board
          boardState={board}
          selectedTubeId={selectedTubeId}
          onTubePress={handleTubePress}
          animTranslateXArray={animTranslateXArray}
          animTranslateYArray={animTranslateYArray}
          animRotateArray={animRotateArray}
          activePourFromId={activePourFromId}
          activePourToId={activePourToId}
          pourColor={pourColor}
          pourAmount={pourAmount}
        />
      </View>

      {/* In-Game Interactive Buttons Panel */}
      <View style={styles.footerContainer}>
        <View style={styles.hudRow}>
          <View style={styles.hudItem}>
            <Text style={styles.hudLabel}>MOVES</Text>
            <Text style={styles.hudVal}>{movesCount}</Text>
          </View>

          <View style={styles.hudDivider} />

          <View style={styles.hudItem}>
            <Text style={styles.hudLabel}>OPTIMAL</Text>
            <Text style={styles.hudVal}>{levelConfig.optimalMoves}</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          {/* Add Tube Power-Up */}
          <TouchableOpacity
            onPress={handleAddTube}
            activeOpacity={0.7}
            disabled={addedExtraTube}
            style={[styles.actionCard, addedExtraTube && styles.actionCardDisabled]}
          >
            <View style={[styles.iconCircle, addedExtraTube && styles.iconCircleDisabled]}>
              <Ionicons name="add" size={20} color={addedExtraTube ? "rgba(255,255,255,0.2)" : "#FFF"} />
            </View>
            <Text style={[styles.actionLabel, addedExtraTube && styles.actionLabelDisabled]}>+1 Tube</Text>
          </TouchableOpacity>

          {/* Undo Move Button */}
          <TouchableOpacity
            onPress={handleUndo}
            activeOpacity={0.7}
            disabled={history.length === 0}
            style={[styles.actionCard, history.length === 0 && styles.actionCardDisabled]}
          >
            <View style={[styles.iconCircle, history.length === 0 && styles.iconCircleDisabled]}>
              <Ionicons name="arrow-undo" size={18} color={history.length === 0 ? "rgba(255,255,255,0.2)" : "#FFF"} />
            </View>
            <Text style={[styles.actionLabel, history.length === 0 && styles.actionLabelDisabled]}>Undo</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Victory Overlay Modal */}
      <VictoryModal
        visible={showVictory}
        levelId={levelId}
        moves={movesCount}
        optimalMoves={levelConfig.optimalMoves}
        difficulty={levelConfig.difficulty}
        onNextLevel={handleNextLevel}
        onLevelSelect={onBackPress}
        onRestart={resetLevel}
      />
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
    paddingTop: 15,
    paddingBottom: 10,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.glassBg,
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelInfo: {
    alignItems: 'center',
  },
  levelTitle: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    color: '#FFF',
    letterSpacing: 1,
  },
  diffText: {
    fontSize: FONTS.size.xs,
    color: COLORS.accentSecondary,
    fontWeight: FONTS.weight.medium,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  resetBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.glassBg,
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  muteBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.glassBg,
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  footerContainer: {
    paddingHorizontal: 24,
    paddingBottom: 35,
    paddingTop: 10,
  },
  hudRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  hudItem: {
    flex: 1,
    alignItems: 'center',
  },
  hudLabel: {
    fontSize: 10,
    color: COLORS.glassTextSecondary,
    fontWeight: FONTS.weight.regular,
    letterSpacing: 0.8,
  },
  hudVal: {
    fontSize: FONTS.size.md,
    color: '#FFF',
    fontWeight: FONTS.weight.bold,
    marginTop: 2,
  },
  hudDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    flex: 0.47,
    backgroundColor: COLORS.glassBg,
    borderColor: COLORS.glassBorder,
    borderWidth: 1.2,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  actionCardDisabled: {
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderColor: 'rgba(255,255,255,0.03)',
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(124, 77, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  iconCircleDisabled: {
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  actionLabel: {
    color: '#FFF',
    fontSize: FONTS.size.sm,
    fontWeight: FONTS.weight.bold,
  },
  actionLabelDisabled: {
    color: 'rgba(255, 255, 255, 0.2)',
  }
});
