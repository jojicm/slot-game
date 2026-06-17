import { _decorator, Component, Node, Prefab, SpriteFrame } from 'cc';
import { REEL_COUNT, ROW_COUNT } from '../models/GameConfig';
import { SpinResult } from '../models/WinEvaluator';
import { Reel } from './Reel';

const { ccclass, property } = _decorator;

@ccclass('ReelGrid')
export class ReelGrid extends Component {
    @property({ type: Prefab, tooltip: 'Symbol prefab (Sprite + SymbolView)' })
    public symbolPrefab: Prefab = null!;

    @property({
        type: [SpriteFrame],
        tooltip: 'Exactly 10 frames, ordered by SymbolId: W, H1, H2, H3, H4, L1, L2, L3, L4, L5',
    })
    public symbolFrames: SpriteFrame[] = [];

    @property({ tooltip: 'Horizontal distance between reel centers' })
    public cellWidth: number = 160;

    @property({ tooltip: 'Vertical distance between symbol centers' })
    public cellHeight: number = 170;

    @property({ tooltip: 'Symbols passed before the first reel stops' })
    public baseSteps: number = 16;

    @property({ tooltip: 'Extra symbols per subsequent reel' })
    public stepsPerReel: number = 4;

    @property({ tooltip: 'Spin duration of the first reel (s)' })
    public baseDuration: number = 0.8;

    @property({ tooltip: 'Extra duration per subsequent reel (s)' })
    public durationPerReel: number = 0.2;

    @property({ tooltip: 'Start delay between reels (s)' })
    public delayPerReel: number = 0.1;

    private reels: Reel[] = [];

    protected onLoad(): void {
        if (this.symbolFrames.length !== 10) {
            console.warn(`ReelGrid: expected 10 symbol frames, got ${this.symbolFrames.length}`);
        }
        this.buildReels();
    }

    private buildReels(): void {
        for (let i = 0; i < REEL_COUNT; i++) {
            const reelNode = new Node(`reel_${i}`);
            reelNode.setParent(this.node);
            const x = (i - (REEL_COUNT - 1) / 2) * this.cellWidth;
            reelNode.setPosition(x, 0);

            const reel = reelNode.addComponent(Reel);
            reel.init({
                symbolPrefab: this.symbolPrefab,
                frames: this.symbolFrames,
                cellHeight: this.cellHeight,
            });
            this.reels.push(reel);
        }
    }

    /** Spins all reels left-to-right and resolves when the last one lands. */
    public spin(result: SpinResult): Promise<void> {
        const spins = this.reels.map((reel, i) =>
            reel.spin(result[i], {
                steps: this.baseSteps + i * this.stepsPerReel,
                duration: this.baseDuration + i * this.durationPerReel,
                delay: i * this.delayPerReel,
            }),
        );
        return Promise.all(spins).then(() => undefined);
    }

    /** Starts looping pulse on the given positions. */
    public startWinHighlight(positions: ReadonlyArray<readonly [number, number]>): void {
        const unique = new Map<string, readonly [number, number]>();
        positions.forEach((p) => unique.set(`${p[0]}:${p[1]}`, p));
        unique.forEach(([reel, row]) => {
            this.reels[reel].getSymbolAt(row).pulse();
        });
    }

    public stopWinHighlight(): void {
        for (const reel of this.reels) {
            for (let row = 0; row < ROW_COUNT; row++) {
                reel.getSymbolAt(row).stopPulse();
            }
        }
    }

    /** Instantly fills the board, initial screen. */
    public setBoard(result: SpinResult): void {
        this.reels.forEach((reel, i) => reel.setColumn(result[i]));
    }
}