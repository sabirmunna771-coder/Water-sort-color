/**
 * Core game logic for Water Color Sort.
 * 
 * Data Representation:
 * - BoardState: Array of Tubes (e.g., [["red", "blue", "blue", "green"], ["green"], []])
 * - Tube: Array of strings representing colors (index 0 is the bottom, last index is the top).
 * - Max capacity of a tube is 4 units of water.
 */

export const MAX_CAPACITY = 4;

/**
 * Checks if water can be poured from one tube to another.
 * 
 * @param {Array<string>} fromTube - Source tube array.
 * @param {Array<string>} toTube - Destination tube array.
 * @returns {boolean} - True if the pour is valid, false otherwise.
 */
export function canPour(fromTube, toTube) {
  // Rule 1: Cannot pour from an empty tube
  if (!fromTube || fromTube.length === 0) {
    return false;
  }

  // Rule 2: Cannot pour into a full tube
  if (!toTube || toTube.length >= MAX_CAPACITY) {
    return false;
  }

  // Get the top color of the source tube
  const fromColor = fromTube[fromTube.length - 1];

  // Rule 3: Destination must be empty or have the same top color
  if (toTube.length > 0) {
    const toColor = toTube[toTube.length - 1];
    if (fromColor !== toColor) {
      return false;
    }
  }

  return true;
}

/**
 * Calculates the amount of water and the color that will be poured.
 * 
 * @param {Array<string>} fromTube - Source tube array.
 * @param {Array<string>} toTube - Destination tube array.
 * @returns {Object} - { color: string, amount: number }
 */
export function getPourDetails(fromTube, toTube) {
  if (!canPour(fromTube, toTube)) {
    return { color: null, amount: 0 };
  }

  const color = fromTube[fromTube.length - 1];
  
  // Count how many consecutive units of this color are at the top of the source tube
  let consecutiveCount = 0;
  for (let i = fromTube.length - 1; i >= 0; i--) {
    if (fromTube[i] === color) {
      consecutiveCount++;
    } else {
      break;
    }
  }

  // Calculate available space in the destination tube
  const availableSpace = MAX_CAPACITY - toTube.length;

  // We can only pour up to the available space
  const amount = Math.min(consecutiveCount, availableSpace);

  return { color, amount };
}

/**
 * Pours water from fromTube to toTube and returns the new state of both tubes.
 * 
 * @param {Array<string>} fromTube - Source tube array.
 * @param {Array<string>} toTube - Destination tube array.
 * @returns {Object} - { nextFromTube: Array, nextToTube: Array, color: string, amount: number }
 */
export function pourWater(fromTube, toTube) {
  const { color, amount } = getPourDetails(fromTube, toTube);

  if (amount === 0) {
    return {
      nextFromTube: [...fromTube],
      nextToTube: [...toTube],
      color: null,
      amount: 0
    };
  }

  // Create copies of the tubes
  const nextFromTube = [...fromTube];
  const nextToTube = [...toTube];

  // Perform the transfer
  for (let i = 0; i < amount; i++) {
    nextFromTube.pop();
    nextToTube.push(color);
  }

  return {
    nextFromTube,
    nextToTube,
    color,
    amount
  };
}

/**
 * Checks if the current board state is a winning state.
 * Win condition: Every tube must be completely empty or full with 4 units of the same color.
 * 
 * @param {Array<Array<string>>} board - The array of tubes.
 * @returns {boolean} - True if the level is solved, false otherwise.
 */
export function checkWinCondition(board) {
  if (!board || board.length === 0) {
    return false;
  }

  return board.every(tube => {
    // Tube is either completely empty...
    if (tube.length === 0) {
      return true;
    }
    // ...or is completely full (4 units) AND all units have the identical color.
    if (tube.length === MAX_CAPACITY) {
      const firstColor = tube[0];
      return tube.every(unit => unit === firstColor);
    }
    // Any partially filled tube (e.g. 1, 2, or 3 units) is not in a fully sorted state
    return false;
  });
}

/**
 * Deep clones a board state.
 * 
 * @param {Array<Array<string>>} board - The board state to clone.
 * @returns {Array<Array<string>>} - A deep copy of the board.
 */
export function cloneBoard(board) {
  return board.map(tube => [...tube]);
}
