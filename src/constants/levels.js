/**
 * Level Database for Water Color Sort.
 * 
 * Each level represents a board of tubes.
 * - Tubes can have at most 4 items.
 * - The bottom item is index 0; the top item is the last element.
 * - String keys correspond directly to keys in COLORS.waterGradients (e.g., "red", "blue").
 */

export const LEVELS = [
  {
    id: 1,
    name: "Level 1",
    difficulty: "Easy",
    optimalMoves: 3,
    tubes: [
      ["red", "blue", "red", "blue"],
      ["blue", "red", "blue", "red"],
      []
    ]
  },
  {
    id: 2,
    name: "Level 2",
    difficulty: "Easy",
    optimalMoves: 4,
    tubes: [
      ["blue", "blue", "red", "red"],
      ["red", "red", "blue", "blue"],
      []
    ]
  },
  {
    id: 3,
    name: "Level 3",
    difficulty: "Easy",
    optimalMoves: 6,
    tubes: [
      ["green", "red", "green", "red"],
      ["red", "green", "red", "green"],
      []
    ]
  },
  {
    id: 4,
    name: "Level 4",
    difficulty: "Medium",
    optimalMoves: 9,
    tubes: [
      ["red", "blue", "green", "red"],
      ["green", "blue", "red", "green"],
      ["blue", "green", "blue", "red"],
      [],
      []
    ]
  },
  {
    id: 5,
    name: "Level 5",
    difficulty: "Medium",
    optimalMoves: 12,
    tubes: [
      ["blue", "yellow", "blue", "yellow"],
      ["yellow", "blue", "yellow", "blue"],
      ["red", "red", "red", "red"],
      []
    ]
  },
  {
    id: 6,
    name: "Level 6",
    difficulty: "Medium",
    optimalMoves: 14,
    tubes: [
      ["red", "blue", "yellow", "green"],
      ["yellow", "green", "blue", "red"],
      ["green", "red", "green", "blue"],
      ["blue", "yellow", "red", "yellow"],
      [],
      []
    ]
  },
  {
    id: 7,
    name: "Level 7",
    difficulty: "Medium",
    optimalMoves: 16,
    tubes: [
      ["purple", "red", "purple", "red"],
      ["red", "purple", "red", "purple"],
      ["blue", "blue", "blue", "blue"],
      [],
      []
    ]
  },
  {
    id: 8,
    name: "Level 8",
    difficulty: "Hard",
    optimalMoves: 22,
    tubes: [
      ["purple", "yellow", "green", "blue"],
      ["blue", "purple", "yellow", "green"],
      ["green", "blue", "purple", "yellow"],
      ["yellow", "green", "blue", "purple"],
      [],
      []
    ]
  },
  {
    id: 9,
    name: "Level 9",
    difficulty: "Hard",
    optimalMoves: 24,
    tubes: [
      ["orange", "red", "orange", "blue"],
      ["blue", "orange", "red", "blue"],
      ["red", "blue", "orange", "red"],
      [],
      []
    ]
  },
  {
    id: 10,
    name: "Level 10",
    difficulty: "Hard",
    optimalMoves: 28,
    tubes: [
      ["pink", "orange", "pink", "orange"],
      ["orange", "pink", "orange", "pink"],
      ["green", "green", "green", "green"],
      ["blue", "blue", "blue", "blue"],
      [],
      []
    ]
  },
  {
    id: 11,
    name: "Level 11",
    difficulty: "Hard",
    optimalMoves: 32,
    tubes: [
      ["red", "green", "blue", "yellow"],
      ["purple", "orange", "pink", "red"],
      ["green", "blue", "yellow", "purple"],
      ["orange", "pink", "red", "green"],
      ["blue", "yellow", "purple", "orange"],
      ["pink", "purple", "pink", "yellow"],
      [],
      []
    ]
  },
  {
    id: 12,
    name: "Level 12",
    difficulty: "Hard",
    optimalMoves: 34,
    tubes: [
      ["teal", "brown", "teal", "brown"],
      ["brown", "teal", "brown", "teal"],
      ["orange", "orange", "orange", "orange"],
      ["purple", "purple", "purple", "purple"],
      [],
      []
    ]
  },
  {
    id: 13,
    name: "Level 13",
    difficulty: "Expert",
    optimalMoves: 40,
    tubes: [
      ["red", "blue", "green", "yellow"],
      ["purple", "orange", "pink", "teal"],
      ["lime", "red", "blue", "green"],
      ["yellow", "purple", "orange", "pink"],
      ["teal", "lime", "red", "blue"],
      ["green", "yellow", "purple", "orange"],
      ["pink", "teal", "lime", "lime"],
      [],
      []
    ]
  },
  {
    id: 14,
    name: "Level 14",
    difficulty: "Expert",
    optimalMoves: 45,
    tubes: [
      ["brown", "lime", "teal", "pink"],
      ["purple", "orange", "yellow", "green"],
      ["blue", "red", "brown", "lime"],
      ["teal", "pink", "purple", "orange"],
      ["yellow", "green", "blue", "red"],
      ["brown", "lime", "teal", "pink"],
      ["purple", "orange", "yellow", "green"],
      ["blue", "red", "blue", "red"],
      [],
      []
    ]
  },
  {
    id: 15,
    name: "Level 15",
    difficulty: "Expert",
    optimalMoves: 50,
    tubes: [
      ["red", "blue", "green", "yellow"],
      ["purple", "orange", "pink", "teal"],
      ["brown", "lime", "red", "blue"],
      ["green", "yellow", "purple", "orange"],
      ["pink", "teal", "brown", "lime"],
      ["red", "blue", "green", "yellow"],
      ["purple", "orange", "pink", "teal"],
      ["brown", "lime", "brown", "lime"],
      [],
      []
    ]
  }
];
