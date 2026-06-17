import { ROW_COUNT, REEL_COUNT, SymbolId } from './GameConfig';
import { SpinResult  } from './WinEvaluator';

const DEFAULT_STRIP: ReadonlyArray<SymbolId> = [
    SymbolId.WILD,
    SymbolId.H1,
    SymbolId.H2, SymbolId.H2,
    SymbolId.H3, SymbolId.H3,
    SymbolId.H4, SymbolId.H4,
    SymbolId.L1, SymbolId.L1, SymbolId.L1,
    SymbolId.L2, SymbolId.L2, SymbolId.L2,
    SymbolId.L3, SymbolId.L3, SymbolId.L3,
    SymbolId.L4, SymbolId.L4, SymbolId.L4,
    SymbolId.L5, SymbolId.L5, SymbolId.L5,
];

export class SpinResultGenerator {

    private readonly strips: ReadonlyArray<ReadonlyArray<SymbolId>>;
    private readonly random: () => number;

    /**
     * @param strips optional custom reel strips (one per reel)
     * @param random injectable RNG for deterministic tests (default Math.random)
     */
    constructor(strips?: ReadonlyArray<ReadonlyArray<SymbolId>>, random: () => number = Math.random,) {
        this.strips =
            strips ?? Array.from({ length: REEL_COUNT }, () => DEFAULT_STRIP);
        this.random = random;
    }

    /**
     * Returns a result [reel][row] by picking a random stop position
     * on each strip and reading ROW_COUNT consecutive symbols.
     */
    public generate(): SpinResult  {

        const result: SpinResult  = [];

        for (let reel = 0; reel < REEL_COUNT; reel++) {
            const strip = this.strips[reel];
            const stop = Math.floor(this.random() * strip.length);
            const column: SymbolId[] = [];
            for (let row = 0; row < ROW_COUNT; row++) {
                column.push(strip[(stop + row) % strip.length]);
            }
            result.push(column);
        }
        
        return result;
    }
}