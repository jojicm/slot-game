import { _decorator, Component } from 'cc';
import { SpinResultGenerator } from '../models/SpinResultGenerator';
import { WinEvaluator } from '../models/WinEvaluator';
import { ReelGrid } from '../views/ReelGrid';
import { UIView } from '../views/UIView';

const { ccclass, property } = _decorator;

enum GameState {
    Idle = 'Idle',
    Spinning = 'Spinning',
    Presenting = 'Presenting',
}

@ccclass('GameController')
export class GameController extends Component {
    @property(ReelGrid)
    public reelGrid: ReelGrid = null!;

    @property(UIView)
    public uiView: UIView = null!;

    private readonly generator = new SpinResultGenerator();
    private state: GameState = GameState.Idle;

    protected start(): void {
        this.uiView.onSpinRequested = () => this.onSpinRequested();
        // Fill the board so the game doesn't start on random prefab symbols.
        this.reelGrid.setBoard(this.generator.generate());
    }

    private onSpinRequested(): void {
        if (this.state !== GameState.Idle) {
            return;
        }
        void this.runSpin();
    }

    private async runSpin(): Promise<void> {
        this.setState(GameState.Spinning);
        this.uiView.setSpinEnabled(false);
        this.uiView.setWin(0);
        this.reelGrid.stopWinHighlight();

        const result = this.generator.generate();     
        const evaluation = WinEvaluator.evaluate(result);
        await this.reelGrid.spin(result);

        this.setState(GameState.Presenting);
        
        if (evaluation.totalPayout > 0) {
            const positions: Array<[number, number]> = [];
            for (const win of evaluation.lineWins) {
                positions.push(...win.positions);
            }
            this.reelGrid.startWinHighlight(positions); 
            await this.uiView.animateCounter(evaluation.totalPayout);
        }

        this.setState(GameState.Idle);
        this.uiView.setSpinEnabled(true);
    }

    private setState(next: GameState): void {
        this.state = next;
    }
}