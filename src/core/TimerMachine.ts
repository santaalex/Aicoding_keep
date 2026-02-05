

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export class TimerMachine {

    private currentSeconds = 60;
    private status: TimerStatus = 'idle';
    private timer: number | null = null;
    private onTick: (seconds: number, currentActionIndex: number) => void;
    private onComplete: () => void;

    constructor(onTick: (s: number, idx: number) => void, onComplete: () => void) {
        this.onTick = onTick;
        this.onComplete = onComplete;
    }

    start() {
        if (this.status === 'running') return;
        this.status = 'running';
        this.timer = window.setInterval(() => {
            this.currentSeconds--;

            const actionIndex = Math.min(2, Math.floor((60 - this.currentSeconds) / 20));
            this.onTick(this.currentSeconds, actionIndex < 0 ? 0 : actionIndex);

            if (this.currentSeconds <= 0) {
                this.stop();
                this.status = 'completed';
                this.onComplete();
            }
        }, 1000);
    }

    pause() {
        this.status = 'paused';
        if (this.timer) clearInterval(this.timer);
    }

    resume() {
        this.start();
    }

    stop() {
        if (this.timer) clearInterval(this.timer);
        this.status = 'idle';
    }

    getStatus() { return this.status; }
    getTimeLeft() { return this.currentSeconds; }
}
