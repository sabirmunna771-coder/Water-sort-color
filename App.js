import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from './src/constants/theme';
import { LEVELS } from './src/constants/levels';
import HomeScreen from './src/screens/HomeScreen';
import LevelSelectScreen from './src/screens/LevelSelectScreen';
import GameScreen from './src/screens/GameScreen';
import useGameAudio from './src/hooks/useGameAudio';

// AsyncStorage Keys
const KEY_HIGHEST_UNLOCKED = '@watercolor_highest_unlocked';
const KEY_COMPLETED_LEVELS = '@watercolor_completed_levels';
const KEY_SOUND_ENABLED = '@watercolor_sound_enabled';
const KEY_HAPTICS_ENABLED = '@watercolor_haptics_enabled';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState('home'); // 'home' | 'levels' | 'game'
  const [selectedLevelId, setSelectedLevelId] = useState(1);

  // Persistent Player Stats
  const [highestUnlockedLevel, setHighestUnlockedLevel] = useState(1);
  const [completedLevels, setCompletedLevels] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  // ─── Audio Engine ─────────────────────────────────────────────────────────
  // Mounted here so BGM persists across Home → LevelSelect → Game screens.
  const { isMuted, toggleMute, playPourSound, playErrorSound, playWinSound } =
    useGameAudio({ soundEnabled, hapticsEnabled });

  // Load stats from AsyncStorage on launch
  useEffect(() => {
    async function loadStats() {
      try {
        const storedHighest = await AsyncStorage.getItem(KEY_HIGHEST_UNLOCKED);
        const storedCompleted = await AsyncStorage.getItem(KEY_COMPLETED_LEVELS);
        const storedSound = await AsyncStorage.getItem(KEY_SOUND_ENABLED);
        const storedHaptics = await AsyncStorage.getItem(KEY_HAPTICS_ENABLED);

        if (storedHighest !== null) {
          setHighestUnlockedLevel(parseInt(storedHighest, 10));
        }
        if (storedCompleted !== null) {
          setCompletedLevels(JSON.parse(storedCompleted));
        }
        if (storedSound !== null) {
          setSoundEnabled(JSON.parse(storedSound));
        }
        if (storedHaptics !== null) {
          setHapticsEnabled(JSON.parse(storedHaptics));
        }
      } catch (error) {
        console.error('Failed to load storage data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  // Update sound persistence
  const handleToggleSound = async () => {
    try {
      const nextVal = !soundEnabled;
      setSoundEnabled(nextVal);
      await AsyncStorage.setItem(KEY_SOUND_ENABLED, JSON.stringify(nextVal));
    } catch (e) {
      console.error(e);
    }
  };

  // Update haptics persistence
  const handleToggleHaptics = async () => {
    try {
      const nextVal = !hapticsEnabled;
      setHapticsEnabled(nextVal);
      await AsyncStorage.setItem(KEY_HAPTICS_ENABLED, JSON.stringify(nextVal));
    } catch (e) {
      console.error(e);
    }
  };

  // Handle victory completion save
  const handleLevelComplete = async (levelId, moves) => {
    try {
      // 1. Record in completed levels array if not already there
      const nextCompleted = [...completedLevels];
      if (!nextCompleted.includes(levelId)) {
        nextCompleted.push(levelId);
        setCompletedLevels(nextCompleted);
        await AsyncStorage.setItem(KEY_COMPLETED_LEVELS, JSON.stringify(nextCompleted));
      }

      // 2. Unlock next level if we just beat the current highest level
      if (levelId === highestUnlockedLevel && levelId < LEVELS.length) {
        const nextHighest = levelId + 1;
        setHighestUnlockedLevel(nextHighest);
        await AsyncStorage.setItem(KEY_HIGHEST_UNLOCKED, nextHighest.toString());
      }
    } catch (error) {
      console.error('Failed to save completion progress:', error);
    }
  };

  const handleLevelSelect = (levelId) => {
    setSelectedLevelId(levelId);
    setCurrentScreen('game');
  };

  const handleNextLevel = () => {
    const nextLevelId = selectedLevelId + 1;
    if (nextLevelId <= LEVELS.length) {
      setSelectedLevelId(nextLevelId);
    } else {
      // Loop back to Level 1 if they completed the whole game!
      setSelectedLevelId(1);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accentPrimary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <StatusBar style="light" translucent />
      
      {currentScreen === 'home' && (
        <HomeScreen
          onPlayPress={() => handleLevelSelect(highestUnlockedLevel)}
          onLevelSelectPress={() => setCurrentScreen('levels')}
          soundEnabled={soundEnabled}
          hapticsEnabled={hapticsEnabled}
          onToggleSound={handleToggleSound}
          onToggleHaptics={handleToggleHaptics}
          highestUnlockedLevel={highestUnlockedLevel}
          isMuted={isMuted}
          onToggleMute={toggleMute}
        />
      )}

      {currentScreen === 'levels' && (
        <LevelSelectScreen
          highestUnlockedLevel={highestUnlockedLevel}
          completedLevels={completedLevels}
          onLevelSelect={handleLevelSelect}
          onBackPress={() => setCurrentScreen('home')}
          hapticsEnabled={hapticsEnabled}
        />
      )}

      {currentScreen === 'game' && (
        <GameScreen
          levelId={selectedLevelId}
          onBackPress={() => setCurrentScreen('levels')}
          onLevelComplete={handleLevelComplete}
          soundEnabled={soundEnabled}
          hapticsEnabled={hapticsEnabled}
          onNextLevelSelect={handleNextLevel}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          playPourSound={playPourSound}
          playErrorSound={playErrorSound}
          playWinSound={playWinSound}
        />
      )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  }
});
