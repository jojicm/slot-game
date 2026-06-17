import { _decorator, Component, Sprite, SpriteFrame } from 'cc';
import { SymbolId } from '../models/GameConfig';

declare const gsap: any;

const { ccclass, property } = _decorator;

@ccclass('SymbolView')
export class SymbolView extends Component {
    @property(Sprite)
    public sprite: Sprite = null!;
    private winTween: any = null;

    private frames: ReadonlyArray<SpriteFrame> = [];
    private currentId: SymbolId = SymbolId.L5;

    /** Frames must be ordered by SymbolId. */
    public init(frames: ReadonlyArray<SpriteFrame>): void {
        this.frames = frames;
    }

    public get symbolId(): SymbolId {
        return this.currentId;
    }

    public setSymbol(id: SymbolId): void {
        this.currentId = id;
        const frame = this.frames[id];
        if (frame) {
            this.sprite.spriteFrame = frame;
        }
    }

    public pulse(): void {
        this.stopPulse();
        const proxy = { s: 1 };
        this.winTween = gsap.to(proxy, {
            s: 1.18,
            duration: 0.4,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
            onUpdate: () => this.node.setScale(proxy.s, proxy.s, 1),
        });
    }

    public stopPulse(): void {
        if (this.winTween) {
            this.winTween.kill();
            this.winTween = null;
        }
        this.node.setScale(1, 1, 1);
    }
}