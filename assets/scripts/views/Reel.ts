import { _decorator, Component, Node, Prefab, SpriteFrame, instantiate } from 'cc';
import { ROW_COUNT, SYMBOLS, SymbolId } from '../models/GameConfig';
import { SymbolView } from './SymbolView';

declare const gsap: any;

const { ccclass } = _decorator;

export interface ReelSpinOptions {
    /** How many symbols pass by before stopping. */
    steps: number;
    /** Duration of the spin core, in seconds. */
    duration: number;
    /** Start delay in seconds. */
    delay: number;
}

interface ReelInitOptions {
    symbolPrefab: Prefab;
    frames: ReadonlyArray<SpriteFrame>;
    cellHeight: number;
}

@ccclass('Reel')
export class Reel extends Component {
    private strip: Node = null!;
    private cells: SymbolView[] = [];
    private ids: SymbolId[] = [];
    private cellHeight: number = 170;

    private static readonly NODE_COUNT = ROW_COUNT + 2;

    public init(options: ReelInitOptions): void {

        this.cellHeight = options.cellHeight;

        this.strip = new Node('strip');
        this.strip.setParent(this.node);
        this.strip.setPosition(0, 0);

        for (let i = 0; i < Reel.NODE_COUNT; i++) {
            const cellNode = instantiate(options.symbolPrefab);
            cellNode.setParent(this.strip);
            const offsetFromCenter = (Reel.NODE_COUNT - 1) / 2 - i;
            cellNode.setPosition(0, offsetFromCenter * this.cellHeight);

            const view = cellNode.getComponent(SymbolView);
            if (!view) {
                throw new Error('Symbol prefab is missing the SymbolView component');
            }
            view.init(options.frames);

            const id = this.randomSymbolId();
            view.setSymbol(id);
            this.cells.push(view);
            this.ids.push(id);
        }
    }

    /** Instantly show a column, used for the initial board. */
    public setColumn(column: ReadonlyArray<SymbolId>): void {
        for (let row = 0; row < ROW_COUNT; row++) {
            this.ids[row + 1] = column[row];
        }
        this.applyIds();
    }

    /** SymbolView at a visible row, for win presentation. */
    public getSymbolAt(row: number): SymbolView {
        return this.cells[row + 1];
    }

    /**
     * Spins and lands on `finalColumn`.
     * Resolves when the landing bounce finishes.
     */
    public spin(finalColumn: ReadonlyArray<SymbolId>, options: ReelSpinOptions): Promise<void> {
        
        const steps = Math.max(options.steps, ROW_COUNT + 1);

        /** 
        * Pre-plan everything that will enter from the top.
        * Symbols travel downwards, so the bottom row enters first;
        * the very last entry is a random filler that ends up hidden above.
        */
        const queue: SymbolId[] = [];
        for (let i = 0; i < steps; i++) {
            queue.push(this.randomSymbolId());
        }
        queue[steps - 4] = finalColumn[2];
        queue[steps - 3] = finalColumn[1];
        queue[steps - 2] = finalColumn[0];

        return new Promise((resolve) => {
            const cellH = this.cellHeight;
            const proxy = { off: 0, y: 0 };
            let fed = 0;

            const feedUpTo = (step: number) => {
                const target = Math.min(step, steps);
                while (fed < target) {
                    this.advance(queue[fed]);
                    fed++;
                }
            };

            const tl = gsap.timeline({ delay: options.delay, onComplete: () => resolve() });

            tl.to(proxy, {
                y: cellH * 0.18,
                duration: 0.12,
                ease: 'power1.out',
                onUpdate: () => this.strip.setPosition(0, proxy.y),
            });
            tl.to(proxy, {
                y: 0,
                duration: 0.08,
                ease: 'power1.in',
                onUpdate: () => this.strip.setPosition(0, proxy.y),
            });

            tl.to(proxy, {
                off: steps * cellH,
                duration: options.duration,
                ease: 'none',
                onUpdate: () => {
                    feedUpTo(Math.floor(proxy.off / cellH));
                    this.strip.setPosition(0, -(proxy.off % cellH));
                },
                onComplete: () => {
                    feedUpTo(steps);
                    this.strip.setPosition(0, 0);
                },
            });

            tl.to(proxy, {
                y: -cellH * 0.12,
                duration: 0.08,
                ease: 'power1.out',
                onUpdate: () => this.strip.setPosition(0, proxy.y),
            });
            tl.to(proxy, {
                y: 0,
                duration: 0.3,
                ease: 'back.out(2.5)',
                onUpdate: () => this.strip.setPosition(0, proxy.y),
            });
        });
    }

    /** Shift every symbol one cell down and feed `incoming` at the top. */
    private advance(incoming: SymbolId): void {
        for (let i = this.ids.length - 1; i > 0; i--) {
            this.ids[i] = this.ids[i - 1];
        }
        this.ids[0] = incoming;
        this.applyIds();
    }

    private applyIds(): void {
        for (let i = 0; i < this.cells.length; i++) {
            this.cells[i].setSymbol(this.ids[i]);
        }
    }

    private randomSymbolId(): SymbolId {
        return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id;
    }
}