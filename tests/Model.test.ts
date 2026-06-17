import { WinEvaluator } from '../assets/scripts/models/WinEvaluator';
import { SymbolId } from '../assets/scripts/models/GameConfig';
import { SpinResultGenerator } from '../assets/scripts/models/SpinResultGenerator';

const { WILD, H1, H4, L1, L5, L2, H2 } = SymbolId;

function assertEq(actual: unknown, expected: unknown, label: string) {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  (got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)})`);
    if (!ok) (globalThis as any).__failed = true;
}

// result[reel][row], line 1 (index 0) = middle row [1,1,1,1,1]
// Helper: build result where middle row = given symbols, others = filler that can't win
const F1 = L1, F2 = L5; // fillers alternated so top/bottom rows don't accidentally win
function midRow(s: SymbolId[]): SymbolId[][] {
    return s.map((sym, i) => [i % 2 ? F1 : F2, sym, i % 2 ? F2 : F1]);
}

// 1) H1 x5 on middle line = 1000
let r = WinEvaluator.evaluate(midRow([H1, H1, H1, H1, H1]));
assertEq(r.lineWins.find(w => w.lineIndex === 0)?.payout, 1000, 'H1 x5 = 1000');

// 2) Wild substitution: W H1 H1 H1 H1 -> H1 x5 = 1000 (better than wild x1)
r = WinEvaluator.evaluate(midRow([WILD, H1, H1, H1, H1]));
assertEq(r.lineWins.find(w => w.lineIndex === 0)?.payout, 1000, 'W+H1x4 pays as H1 x5');

// 3) Leading wilds, better as wild: W W W L5 L5 -> wild x3 = 100 vs L5 x5 = 100 -> equal, 100
r = WinEvaluator.evaluate(midRow([WILD, WILD, WILD, L5, L5]));
assertEq(r.lineWins.find(w => w.lineIndex === 0)?.payout, 100, 'WWW L5 L5 = 100');

// 4) W W W W L2: wild x4 = 1000 vs L2 x5 = 150 -> wild wins
const w4 = WinEvaluator.evaluate(midRow([WILD, WILD, WILD, WILD, L2])).lineWins.find(w => w.lineIndex === 0)!;
assertEq(w4.payout, 1000, 'WWWW L2 pays as Wild x4 = 1000');
assertEq(w4.symbolId, WILD, '...paid as WILD');
assertEq(w4.matchCount, 4, '...count 4');

// 5) All wilds = 2000
r = WinEvaluator.evaluate(midRow([WILD, WILD, WILD, WILD, WILD]));
assertEq(r.lineWins.find(w => w.lineIndex === 0)?.payout, 2000, 'Wild x5 = 2000');

// 6) No win: only 2 in a row
r = WinEvaluator.evaluate(midRow([H2, H2, L1, H2, H2]));
assertEq(r.lineWins.find(w => w.lineIndex === 0), undefined, 'x2 pays nothing');

// 7) Broken run doesn't pay right side: H4 L1 H4 H4 H4 -> nothing (left to right only)
r = WinEvaluator.evaluate(midRow([H4, L1, H4, H4, H4]));
assertEq(r.lineWins.find(w => w.lineIndex === 0), undefined, 'left-to-right only');

// 8) Positions reported correctly for zig-zag line 4 [0,1,2,1,0]
const m: SymbolId[][] = [
    [H2, F1, F2], [F2, H2, F1], [F1, F2, H2], [F2, H2, F1], [L1, F1, F2],
];
const zz = WinEvaluator.evaluate(m).lineWins.find(w => w.lineIndex === 3)!;
assertEq(zz.matchCount, 4, 'zig-zag line H2 x4');
assertEq(zz.positions, [[0,0],[1,1],[2,2],[3,1]], 'zig-zag positions');

// 9) Generator sanity: 5x3, valid ids, deterministic with injected RNG
const gen = new SpinResultGenerator(undefined, () => 0.5);
const g1 = gen.generate(), g2 = gen.generate();
assertEq(g1.length, 5, 'generator: 5 reels');
assertEq(g1[0].length, 3, 'generator: 3 rows');
assertEq(g1, g2, 'generator: deterministic with fixed RNG');

console.log('done');