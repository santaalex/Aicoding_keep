import { TrainingPlan } from '../core/TrainingEngine';
import { TimerMachine } from '../core/TimerMachine';

export class TrainingPage {
    private container: HTMLElement;
    private plan: TrainingPlan;
    private timer: TimerMachine;
    private onFinish: () => void;

    constructor(container: HTMLElement, plan: TrainingPlan, onFinish: () => void) {
        this.container = container;
        this.plan = plan;
        this.onFinish = onFinish;
        this.timer = new TimerMachine(
            (seconds, actionIdx) => this.updateUI(seconds, actionIdx),
            () => this.onFinish()
        );
    }

    render() {
        this.container.innerHTML = `
      <div class="training-screen fade-in" style="display: flex; flex-direction: column; min-height: 100vh; position: relative;">
        <!-- Header -->
        <header style="display: flex; justify-content: space-between; align-items: center; padding: 24px;">
           <div style="font-size: 14px; font-weight: 700; color: var(--text-dim); text-transform: uppercase; letter-spacing: 2px;">
            Round <span style="color: var(--primary-color)" id="current-round-text">1</span>/3
          </div>
          <button id="exit-training" style="background: rgba(255,255,255,0.05); border: 1px solid var(--glass-border); color: #ff4444; padding: 8px 16px; border-radius: 12px; font-size: 12px; font-weight: 700; cursor: pointer;">放弃</button>
        </header>

        <!-- Main Timer Section -->
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px;">
          <div class="timer-container" style="position: relative; width: 300px; height: 300px; display: flex; align-items: center; justify-content: center; margin-bottom: 40px;">
            <!-- 环形进度条 -->
            <svg style="position: absolute; width: 100%; height: 100%; transform: rotate(-90deg);">
              <circle cx="150" cy="150" r="140" stroke="rgba(255,255,255,0.05)" stroke-width="8" fill="none" />
              <circle id="progress-ring" cx="150" cy="150" r="140" stroke="var(--primary-color)" stroke-width="12" fill="none" 
                stroke-dasharray="879.6" stroke-dashoffset="0" stroke-linecap="round" style="filter: drop-shadow(var(--neon-shadow)); transition: stroke-dashoffset 1s linear, stroke 0.3s;" />
            </svg>
            
            <div class="timer-content" style="text-align: center; z-index: 1;">
              <div id="timer-display" style="font-size: 96px; font-weight: 900; line-height: 1; color: #fff; font-variant-numeric: tabular-nums;">60</div>
              <div id="action-hint" style="font-size: 14px; color: var(--text-dim); margin-top: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 3px;">Ready</div>
            </div>
          </div>

          <div class="action-card card" style="width: 100%; text-align: center; border-color: rgba(208, 255, 0, 0.2); animation: fadeIn 0.8s ease;">
             <p style="font-size: 12px; color: var(--primary-color); font-weight: 800; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 2px;">Current Action</p>
             <h2 id="current-action-name" style="font-size: 32px; margin: 0 0 16px; font-weight: 900; color: #fff;">${this.plan.actions[0].name}</h2>
             <div style="height: 2px; width: 40px; background: var(--primary-color); margin: 0 auto 16px; border-radius: 1px;"></div>
             <p id="action-desc-text" style="font-size: 15px; color: var(--text-dim); min-height: 3em; line-height: 1.6;">${this.plan.actions[0].description || '全力以赴，完成这组动作'}</p>
          </div>
        </div>

        <!-- Controls Area -->
        <div style="padding: 40px 24px;">
           <button id="main-ctrl-btn" class="btn-primary">开始训练</button>
           
           <div id="next-up" style="margin-top: 32px; text-align: center; padding: 12px; border-radius: 16px; background: rgba(255,255,255,0.02);">
              <span style="font-size: 11px; color: var(--text-dim); text-transform: uppercase; letter-spacing: 1px;">Next Up</span>
              <p style="margin: 4px 0 0; font-weight: 700; color: rgba(255,255,255,0.8);">${this.plan.actions[1].name}</p>
           </div>
        </div>
      </div>

      <style>
        .timer-content.pulse {
          animation: heartBeat 0.8s infinite alternate cubic-bezier(0.4, 0, 0.6, 1);
        }
        @keyframes heartBeat {
          from { transform: scale(1); opacity: 0.9; }
          to { transform: scale(1.08); opacity: 1; }
        }
      </style>
    `;

        this.setupListeners();
    }

    private setupListeners() {
        const ctrlBtn = document.getElementById('main-ctrl-btn') as HTMLButtonElement;
        const exitBtn = document.getElementById('exit-training');
        const hint = document.getElementById('action-hint');

        ctrlBtn.addEventListener('click', () => {
            const status = this.timer.getStatus();
            if (status === 'idle') {
                this.timer.start();
                ctrlBtn.innerText = '暂停训练';
                ctrlBtn.classList.add('btn-secondary'); // 假设我们在 CSS 中定义了弱化样式
                if (hint) hint.innerText = 'Executing';
            } else if (status === 'running') {
                this.timer.pause();
                ctrlBtn.innerText = '继续训练';
                if (hint) hint.innerText = 'Paused';
            } else if (status === 'paused') {
                this.timer.resume();
                ctrlBtn.innerText = '暂停训练';
                if (hint) hint.innerText = 'Executing';
            }
        });

        exitBtn?.addEventListener('click', () => {
            if (confirm('确定要放弃本次训练吗？数据将不会被保存。')) {
                this.timer.stop();
                window.location.reload();
            }
        });
    }

    private updateUI(seconds: number, actionIdx: number) {
        const timerDisplay = document.getElementById('timer-display');
        const actionName = document.getElementById('current-action-name');
        const actionDesc = document.getElementById('action-desc-text');
        const ring = document.getElementById('progress-ring') as unknown as SVGCircleElement;
        const roundText = document.getElementById('current-round-text');
        const timerContent = document.querySelector('.timer-content');

        if (timerDisplay) timerDisplay.innerText = Math.max(0, seconds).toString();
        if (roundText) roundText.innerText = (actionIdx + 1).toString();

        // 环形进度计算 (周长约为 879.6)
        if (ring) {
            const totalOffset = 879.6;
            const progress = seconds / 60;
            ring.style.strokeDashoffset = (totalOffset * (1 - progress)).toString();

            // 倒计时关键时刻变色 (最后 10 秒)
            if (seconds <= 10 && seconds > 0) {
                ring.style.stroke = '#ff4444';
                if (timerDisplay) timerDisplay.style.color = '#ff4444';
            } else {
                ring.style.stroke = 'var(--primary-color)';
                if (timerDisplay) timerDisplay.style.color = '#fff';
            }
        }

        // 动作信息更新 (带淡入效果)
        if (actionName && this.plan.actions[actionIdx]) {
            const currentAction = this.plan.actions[actionIdx];
            if (actionName.innerText !== currentAction.name) {
                actionName.innerText = currentAction.name;
                if (actionDesc) actionDesc.innerText = '全面激活肌肉，保持身体稳定'; // 简单兜底描述

                // 触发刷新动画
                actionName.parentElement?.classList.remove('fade-in');
                void actionName.offsetWidth;
                actionName.parentElement?.classList.add('fade-in');
            }
        }

        // 心跳脉动动效 (最后 10 秒)
        if (timerContent) {
            if (seconds <= 10 && seconds > 0) {
                timerContent.classList.add('pulse');
            } else {
                timerContent.classList.remove('pulse');
            }
        }

        // 下一段预告更新
        const nextUp = document.getElementById('next-up');
        if (nextUp) {
            if (actionIdx < 2) {
                nextUp.style.opacity = '1';
                nextUp.querySelector('p')!.innerText = this.plan.actions[actionIdx + 1].name;
            } else {
                nextUp.style.opacity = '0';
            }
        }
    }
}
