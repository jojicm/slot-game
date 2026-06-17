import { _decorator, Button, Component, Label } from 'cc';

declare const gsap: any;

const { ccclass, property } = _decorator;

@ccclass('UIView')
export class UIView extends Component {
    @property(Button)
    public spinButton: Button = null!;

    @property(Label)
    public winLabel: Label = null!;

    /** Set by the controller. */
    public onSpinRequested: (() => void) | null = null;

    protected onLoad(): void {
        this.spinButton.node.on(Button.EventType.CLICK, this.handleSpinClick, this);
        this.setWin(0);
    }

    protected onDestroy(): void {
        this.spinButton.node.off(Button.EventType.CLICK, this.handleSpinClick, this);
    }

    private handleSpinClick(): void {
        this.onSpinRequested?.();
    }

    public setSpinEnabled(enabled: boolean): void {
        this.spinButton.interactable = enabled;
    }

    public setWin(amount: number): void {
        this.winLabel.string = `WIN: ${amount} €`;
    }

    public animateCounter(amount: number): Promise<void> {
        return new Promise((resolve) => {
            const proxy = { value: 0 };
            gsap.to(proxy, {
                value: amount,
                duration: Math.min(0.4 + amount / 2000, 3),
                ease: 'power1.out',
                onUpdate: () => this.setWin(Math.round(proxy.value)),
                onComplete: () => {
                    this.setWin(amount);
                    resolve();
                },
            });
        });
    }
}