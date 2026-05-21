import { cloneBoard } from './gameLogic';

/**
 * Move history manager to handle Undo capabilities.
 */

/**
 * Pushes a new cloned copy of the board state onto the history stack.
 * 
 * @param {Array<Array<Array<string>>>} stack - The current history stack array.
 * @param {Array<Array<string>>} currentBoard - The board state to save.
 * @returns {Array} - The updated history stack.
 */
export function recordMove(stack, currentBoard) {
  const clone = cloneBoard(currentBoard);
  return [...stack, clone];
}

/**
 * Pops the last board state from the history stack.
 * 
 * @param {Array<Array<Array<string>>>} stack - The current history stack array.
 * @returns {Object} - { nextStack: Array, previousBoard: Array|null }
 */
export function undoMove(stack) {
  if (stack.length === 0) {
    return {
      nextStack: stack,
      previousBoard: null
    };
  }

  const nextStack = [...stack];
  const previousBoard = nextStack.pop();

  return {
    nextStack,
    previousBoard
  };
}
