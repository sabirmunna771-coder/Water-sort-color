import React from 'react';
import { StyleSheet, View } from 'react-native';
import Tube from './Tube';

export default function Board({
  boardState = [],
  selectedTubeId = null,
  onTubePress,
  // Animation hooks passed from GameScreen
  animTranslateXArray = [],
  animTranslateYArray = [],
  animRotateArray = [],
  activePourFromId = null,
  activePourToId = null,
  pourColor = null,
  pourAmount = 0
}) {
  const totalTubes = boardState.length;

  // Symmetrically divide tubes into multiple rows if they don't fit well on one row (limit is 5)
  let row1 = [];
  let row2 = [];

  if (totalTubes <= 5) {
    row1 = boardState.map((tube, idx) => ({ tube, idx }));
  } else {
    // Distribute evenly between two rows
    const half = Math.ceil(totalTubes / 2);
    for (let i = 0; i < boardState.length; i++) {
      if (i < half) {
        row1.push({ tube: boardState[i], idx: i });
      } else {
        row2.push({ tube: boardState[i], idx: i });
      }
    }
  }

  const renderTubeItem = (item) => {
    const { tube, idx } = item;
    return (
      <Tube
        key={`tube-${idx}`}
        id={idx}
        tubeData={tube}
        isSelected={selectedTubeId === idx}
        onPress={onTubePress}
        // Bind parent dynamic animations
        animTranslateX={animTranslateXArray[idx]}
        animTranslateY={animTranslateYArray[idx]}
        animRotate={animRotateArray[idx]}
        activePourFromId={activePourFromId}
        activePourToId={activePourToId}
        pourColor={pourColor}
        pourAmount={pourAmount}
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {row1.map(renderTubeItem)}
      </View>
      {row2.length > 0 && (
        <View style={[styles.row, styles.secondRow]}>
          {row2.map(renderTubeItem)}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    flexWrap: 'nowrap',
    width: '100%',
    marginVertical: 10,
  },
  secondRow: {
    marginTop: 5,
  }
});
