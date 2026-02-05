import { Action } from '../core/actions';

export class CompletionPage {
  private container: HTMLElement;
  private kcal: number;
  private actions: Action[];
  private onConfirm: () => void;

  constructor(container: HTMLElement, kcal: number, actions: Action[], onConfirm: () => void) {
    this.container = container;
    this.kcal = kcal;
    this.actions = actions;
    this.onConfirm = onConfirm;
  }

  render() {
    this.container.innerHTML = `
      <div class="container fade-in" style="text-align: center; padding-top: 40px; display: flex; flex-direction: column; min-height: 100vh;">
        <!-- 胜利图标带外发光 -->
        <div class="victory-icon" style="position: relative; margin-bottom: 24px;">
           <div style="font-size: 80px; filter: drop-shadow(0 0 20px rgba(208, 255, 0, 0.4)); animation: victoryPop 0.8s var(--bezier);">🏆</div>
           <div class="shine" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 120px; height: 120px; background: var(--primary-color); filter: blur(60px); opacity: 0.15; z-index: -1;"></div>
        </div>

        <h1 style="margin-bottom: 8px; font-size: 32px;">恭喜！训练达成</h1>
        <p style="color: var(--text-dim); margin-bottom: 40px; font-weight: 500;">你离更好的自己又近了一步</p>
        
        <div class="card" style="padding: 40px 24px; border-color: rgba(208, 255, 0, 0.2); background: linear-gradient(180deg, rgba(208,255,0,0.05) 0%, transparent 100%);">
          <p style="font-size: 13px; color: var(--text-dim); text-transform: uppercase; letter-spacing: 2px; font-weight: 700; margin-bottom: 12px;">本次消耗 (EST.)</p>
          <div style="font-size: 64px; font-weight: 900; color: var(--primary-color); margin: 8px 0; text-shadow: var(--neon-shadow);">
            ${this.kcal} <small style="font-size: 20px; color: var(--text-dim); font-weight: 600;">KCAL</small>
          </div>
          
          <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 32px;">
            ${this.actions.map(a => `
              <div style="background: rgba(255,255,255,0.03); padding: 10px 16px; border-radius: 14px; font-size: 12px; font-weight: 700; border: 1px solid var(--glass-border); color: rgba(255,255,255,0.8);">
                ${a.name}
              </div>
            `).join('')}
          </div>
        </div>

        <div style="margin-top: auto; padding-bottom: 40px;">
          <button id="btn-checkin" class="btn-primary" style="font-size: 18px;">确认并同步到明道云</button>
          <div id="btn-skip" style="margin-top: 24px; color: var(--text-dim); cursor: pointer; font-weight: 700; font-size: 14px; opacity: 0.6;">暂不上传，仅本地打卡</div>
        </div>
      </div>

      <style>
        @keyframes victoryPop {
          0% { transform: scale(0.5); opacity: 0; }
          60% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        .victory-icon {
          animation: victoryFlicker 3s infinite alternate;
        }
        @keyframes victoryFlicker {
          from { transform: translateY(0); }
          to { transform: translateY(-5px); }
        }
      </style>
    `;

    document.getElementById('btn-checkin')?.addEventListener('click', () => {
      const btn = document.getElementById('btn-checkin') as HTMLButtonElement;
      btn.innerText = '正在同步数据...';
      btn.disabled = true;
      btn.style.opacity = '0.7';
      this.onConfirm();
    });

    document.getElementById('btn-skip')?.addEventListener('click', () => {
      if (confirm('放弃上传云端，数据将只保存在手机本地，确定吗？')) {
        window.location.reload();
      }
    });
  }
}
