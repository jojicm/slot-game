import {MIN_MATCH, PAYLINES, REEL_COUNT, SYMBOL_BY_ID, SymbolId,} from './GameConfig';

/** Result grid: result[reel][row] = SymbolId. 5 columns x 3 rows. */
export type SpinResult  = SymbolId[][];

export interface LineWin {
    /** 0-based payline index (display as index + 1). */
    lineIndex: number;
    /** The symbol the win is paid as. */   
    symbolId: SymbolId;
    /** Number of consecutive matching symbols from the left. */
    matchCount: number;
    /** Payout in coins for a 1-coin line bet. */
    payout: number;
    /** Positions of the winning symbols for win presentation. */
    positions: Array<[number, number]>;
}

export interface SpinEvaluation {
    lineWins: LineWin[];
    /** Sum of all line payouts. */
    totalPayout: number;
}

export class WinEvaluator {
    /**
     * Evaluates every payline against the result.
     * @param result[reel][row], REEL_COUNT x ROW_COUNT
     * @param betPerLine multiplier applied to paytable values (default 1)
     */
    public static evaluate(result: SpinResult , betPerLine: number = 1): SpinEvaluation {
        
        const lineWins: LineWin[] = [];

        PAYLINES.forEach((line, lineIndex) => {
            const win = WinEvaluator.evaluateLine(result, line, lineIndex, betPerLine);
            if (win) {
                lineWins.push(win);
            }
        });

        const totalPayout = lineWins.reduce((sum, w) => sum + w.payout, 0);

        return { lineWins, totalPayout };
    }

    private static evaluateLine(result: SpinResult, line: ReadonlyArray<number>, lineIndex: number, betPerLine: number): LineWin | null {

        const symbols: SymbolId[] = [];

        for (let reel = 0; reel < REEL_COUNT; reel++) {
            symbols.push(result[reel][line[reel]]);
        }

        // Case 1: pay the line as a pure Wild run.
        const wildRun = WinEvaluator.runLength(symbols, SymbolId.WILD);
        const wildWin = WinEvaluator.buildWin(SymbolId.WILD, wildRun, betPerLine);

        // Case 2: pay the line as the first non-wild symbol, with wilds substituting.
        const anchor = symbols.find((s) => s !== SymbolId.WILD);
        let anchorWin: { payout: number; count: number } | null = null;

        if (anchor !== undefined) {
            const anchorRun = WinEvaluator.runLength(symbols, anchor);
            anchorWin = WinEvaluator.buildWin(anchor, anchorRun, betPerLine);
        }

        // Keep the better of the two cases.
        let best: { symbolId: SymbolId; count: number; payout: number } | null = null;

        if (wildWin) {
            best = { symbolId: SymbolId.WILD, count: wildWin.count, payout: wildWin.payout };
        }
        if (anchorWin && (!best || anchorWin.payout > best.payout)) {
            best = { symbolId: anchor!, count: anchorWin.count, payout: anchorWin.payout };
        }
        if (!best) {
            return null;
        }

        const positions: Array<[number, number]> = [];

        for (let reel = 0; reel < best.count; reel++) {
            positions.push([reel, line[reel]]);
        }

        return {lineIndex, symbolId: best.symbolId, matchCount: best.count, payout: best.payout, positions,};
    }

    /** Length of the left-anchored run where each symbol equals target or is Wild. */
    private static runLength(symbols: ReadonlyArray<SymbolId>, target: SymbolId): number {

        let count = 0;

        for (const s of symbols) {
            if (s === target || s === SymbolId.WILD) {
                count++;
            } else {
                break;
            }
        }

        return count;
    }

    private static buildWin(symbolId: SymbolId, count: number, betPerLine: number): { payout: number; count: number } | null {

        if (count < MIN_MATCH) {
            return null;
        }

        const def = SYMBOL_BY_ID.get(symbolId);

        if (!def) {
            return null;
        }

        const clamped = Math.min(count, REEL_COUNT) as 3 | 4 | 5;

        return { payout: def.pays[clamped] * betPerLine, count: clamped };
    }
}