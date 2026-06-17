export enum SymbolId {
    WILD = 0,
    H1 = 1,
    H2 = 2,
    H3 = 3,
    H4 = 4,
    L1 = 5,
    L2 = 6,
    L3 = 7,
    L4 = 8,
    L5 = 9,
}

export interface SymbolDefinition {
    id: SymbolId;
    name: string;
    isWild: boolean;
    /** payout per match count */
    pays: { 3: number; 4: number; 5: number };
}

export const REEL_COUNT = 5;
export const ROW_COUNT = 3;
export const MIN_MATCH = 3;

export const SYMBOLS: ReadonlyArray<SymbolDefinition> = [
    { id: SymbolId.WILD, name: 'W',  isWild: true,  pays: { 3: 100, 4: 1000, 5: 2000 } },
    { id: SymbolId.H1,   name: 'H1', isWild: false, pays: { 3: 50,  4: 500,  5: 1000 } },
    { id: SymbolId.H2,   name: 'H2', isWild: false, pays: { 3: 20,  4: 150,  5: 750  } },
    { id: SymbolId.H3,   name: 'H3', isWild: false, pays: { 3: 15,  4: 100,  5: 500  } },
    { id: SymbolId.H4,   name: 'H4', isWild: false, pays: { 3: 15,  4: 100,  5: 500  } },
    { id: SymbolId.L1,   name: 'L1', isWild: false, pays: { 3: 10,  4: 75,   5: 250  } },
    { id: SymbolId.L2,   name: 'L2', isWild: false, pays: { 3: 5,   4: 50,   5: 150  } },
    { id: SymbolId.L3,   name: 'L3', isWild: false, pays: { 3: 5,   4: 25,   5: 150  } },
    { id: SymbolId.L4,   name: 'L4', isWild: false, pays: { 3: 5,   4: 25,   5: 150  } },
    { id: SymbolId.L5,   name: 'L5', isWild: false, pays: { 3: 5,   4: 15,   5: 100  } },
];

/** Fast lookup by id. */
export const SYMBOL_BY_ID: ReadonlyMap<SymbolId, SymbolDefinition> = new Map(
    SYMBOLS.map((s) => [s.id, s]),
);

/**
 * Paylines as row index per reel (0 = top, 1 = middle, 2 = bottom).
 * Order matches the design document.
 */
export const PAYLINES: ReadonlyArray<ReadonlyArray<number>> = [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0],
    [2, 2, 2, 2, 2],
    [0, 1, 2, 1, 0],
    [2, 1, 0, 1, 2],
    [0, 0, 1, 2, 2],
    [2, 2, 1, 0, 0],
    [1, 0, 0, 0, 1],
    [1, 2, 2, 2, 1],
    [2, 1, 2, 1, 2],
];

export const LINE_COUNT = PAYLINES.length;