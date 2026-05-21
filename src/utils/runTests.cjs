const assert = require('assert');

async function run() {
  console.log('🧪 Loading Game Logic module dynamically...');
  const { canPour, getPourDetails, pourWater, checkWinCondition } = await import('./gameLogic.js');

  console.log('🧪 Starting Water Color Sort Game Logic Tests...');

  // Test Case 1: Empty to Empty / Empty source
  console.log('  - Test Case 1: Pouring from empty tube should be invalid');
  assert.strictEqual(canPour([], []), false);
  assert.strictEqual(canPour([], ['red']), false);

  // Test Case 2: Pouring to full tube
  console.log('  - Test Case 2: Pouring to a full tube should be invalid');
  assert.strictEqual(canPour(['red'], ['blue', 'blue', 'blue', 'blue']), false);

  // Test Case 3: Matching color pour
  console.log('  - Test Case 3: Matching color pour');
  assert.strictEqual(canPour(['red'], ['red']), true);
  assert.strictEqual(canPour(['blue', 'red'], ['red']), true);
  assert.strictEqual(canPour(['blue', 'red'], ['green']), false);

  // Test Case 4: Pour details and consecutive count
  console.log('  - Test Case 4: Pour details and consecutive count');
  // 1 unit of red
  const details1 = getPourDetails(['blue', 'red'], ['red']);
  assert.strictEqual(details1.color, 'red');
  assert.strictEqual(details1.amount, 1);

  // 2 units of red
  const details2 = getPourDetails(['blue', 'red', 'red'], ['red']);
  assert.strictEqual(details2.color, 'red');
  assert.strictEqual(details2.amount, 2);

  // 2 units of red but destination only has space for 1
  const details3 = getPourDetails(['blue', 'red', 'red'], ['blue', 'red', 'red']);
  assert.strictEqual(details3.color, 'red');
  assert.strictEqual(details3.amount, 1);

  // Test Case 5: Executing the pour
  console.log('  - Test Case 5: Executing the pour');
  const fromTube = ['blue', 'red', 'red'];
  const toTube = ['red'];
  const result = pourWater(fromTube, toTube);
  
  assert.deepStrictEqual(result.nextFromTube, ['blue']);
  assert.deepStrictEqual(result.nextToTube, ['red', 'red', 'red']);
  assert.strictEqual(result.color, 'red');
  assert.strictEqual(result.amount, 2);

  // Executing invalid pour
  const invalidResult = pourWater(['blue'], ['red']);
  assert.deepStrictEqual(invalidResult.nextFromTube, ['blue']);
  assert.deepStrictEqual(invalidResult.nextToTube, ['red']);
  assert.strictEqual(invalidResult.amount, 0);

  // Test Case 6: Win Condition
  console.log('  - Test Case 6: Win Condition');
  // Solved state
  const winningBoard = [
    ['red', 'red', 'red', 'red'],
    ['blue', 'blue', 'blue', 'blue'],
    [],
    []
  ];
  assert.strictEqual(checkWinCondition(winningBoard), true);

  // Unsolved state: mixed tube
  const mixedBoard = [
    ['red', 'red', 'red', 'blue'],
    ['blue', 'blue', 'blue', 'red'],
    [],
    []
  ];
  assert.strictEqual(checkWinCondition(mixedBoard), false);

  // Unsolved state: single color but not full
  const partialBoard = [
    ['red', 'red', 'red'],
    ['blue', 'blue', 'blue', 'blue'],
    ['red'],
    []
  ];
  assert.strictEqual(checkWinCondition(partialBoard), false);

  console.log('✅ All Game Logic Tests Passed Successfully!');
}

run().catch(error => {
  console.error('❌ A Test Case Failed:');
  console.error(error);
  process.exit(1);
});
