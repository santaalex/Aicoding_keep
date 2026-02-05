import './style.css';
import { TrainingEngine, TrainingPlan } from './core/TrainingEngine';
import { TrainingPage } from './pages/TrainingPage';
import { DataService, CheckIn } from './core/DataService';
import { CompletionPage } from './pages/CompletionPage';

interface UserProfile {
  id: string;
  age: number;
  height: number;
  weight: number;
  goal: string;
  rowId?: string; // 存储在明道云中的行记录 ID
}

const STORAGE_KEY = 'keep_user_profile';

class App {
  private appContainer: HTMLElement;
  private userProfile: UserProfile | null = null;

  constructor() {
    this.appContainer = document.getElementById('app')!;
    this.init();
  }

  private init() {
    this.userProfile = this.getProfile();
    if (this.userProfile) {
      this.renderHome();
    } else {
      this.renderProfileForm();
    }
  }

  private getProfile(): UserProfile | null {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;
    const profile = JSON.parse(data);
    if (!profile.id) profile.id = Math.random().toString(36).substring(7);
    return profile;
  }

  private async asyncSaveProfile(profile: UserProfile) {
    // 1. 同步到明道云并获取/确认 rowId
    const rowId = await DataService.saveProfile(profile);
    if (rowId) {
      profile.rowId = rowId;
    }

    // 2. 本地持久化
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    this.userProfile = profile;

    // 3. 刷新视图
    this.renderHome();
  }

  private renderProfileForm(editing = false) {
    const profile = this.userProfile;
    this.appContainer.innerHTML = `
      <div class="container">
        <h1>${editing ? '编辑你的档案' : '建立你的档案'}</h1>
        <p>这将帮助我们为你量身定制 1 分钟训练计划</p>
        
        <form id="profile-form" style="margin-top: 30px;">
          <div class="form-group">
            <label>年龄</label>
            <input type="number" name="age" class="input-control" placeholder="输入年龄" required min="10" max="100" value="${profile?.age || ''}">
          </div>
          
          <div class="form-group">
            <label>身高 (cm)</label>
            <input type="number" name="height" class="input-control" placeholder="输入身高" required min="100" max="250" value="${profile?.height || ''}">
          </div>
          
          <div class="form-group">
            <label>体重 (kg)</label>
            <input type="number" name="weight" class="input-control" placeholder="输入体重" required min="30" max="200" value="${profile?.weight || ''}">
          </div>
          
          <div class="form-group">
            <label>健身目标</label>
            <select name="goal" class="input-control" required>
              <option value="" disabled ${!profile ? 'selected' : ''}>选择你的目标</option>
              <option value="减脂" ${profile?.goal === '减脂' ? 'selected' : ''}>减脂 (全身动态)</option>
              <option value="增肌" ${profile?.goal === '增肌' ? 'selected' : ''}>增肌 (力量塑形)</option>
              <option value="塑形" ${profile?.goal === '塑形' ? 'selected' : ''}>塑形 (核心强化)</option>
              <option value="体能" ${profile?.goal === '体能' ? 'selected' : ''}>体能 (高强度间歇)</option>
            </select>
          </div>
          
          <button type="submit" class="btn-primary" style="margin-top: 20px;">${editing ? '保存修改' : '开启我的训练'}</button>
          ${editing ? `<p id="cancel-edit" style="text-align: center; margin-top: 20px; cursor: pointer; color: var(--text-dim); font-weight: 600;">放弃修改</p>` : ''}
        </form>
      </div>
    `;

    document.getElementById('profile-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(e.target as HTMLFormElement);
      const newProfile: UserProfile = {
        id: this.userProfile?.id || Math.random().toString(36).substring(7),
        rowId: this.userProfile?.rowId, // 继承现有的 rowId 确保是更新而非新增
        age: Number(formData.get('age')),
        height: Number(formData.get('height')),
        weight: Number(formData.get('weight')),
        goal: String(formData.get('goal')),
      };
      this.asyncSaveProfile(newProfile);
    });

    document.getElementById('cancel-edit')?.addEventListener('click', () => {
      this.renderHome();
    });
  }

  private renderHome() {
    const profile = this.userProfile!;
    const checkins = DataService.getCheckIns();

    this.appContainer.innerHTML = `
      <div class="container">
        <header style="margin-bottom: 32px; display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <p style="text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700; font-size: 12px; color: var(--primary-color); margin-bottom: 4px;">Welcome Back</p>
            <h1 style="margin-bottom: 0;">Hi, Keeper</h1>
          </div>
          <button id="edit-profile" style="background: var(--glass-bg); border: 1px solid var(--glass-border); color: #fff; padding: 8px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; cursor: pointer; margin-top: 10px;">修改资料</button>
        </header>

        <div class="card" style="background: linear-gradient(135deg, rgba(208, 255, 0, 0.15) 0%, rgba(208, 255, 0, 0.05) 100%); border: 1px solid rgba(208, 255, 0, 0.2); position: relative; overflow: hidden;">
          <div style="position: absolute; top: -20px; right: -20px; width: 100px; height: 100px; background: var(--primary-color); filter: blur(60px); opacity: 0.2;"></div>
          
          <div style="position: relative; z-index: 1;">
            <h3 style="margin: 0 0 8px; font-size: 20px; font-weight: 800; color: #fff;">今日挑战</h3>
            <p style="font-size: 14px; color: var(--text-dim); margin-bottom: 24px;">基于 <strong>${profile.goal}</strong> 目标生成的 60s 训练</p>
            
            <button class="btn-primary" id="btn-start">开始今日训练</button>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-item">
            <span class="stat-value">${profile.weight}</span>
            <span class="stat-label">体重 kg</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${profile.age}</span>
            <span class="stat-label">年龄</span>
          </div>
          <div class="stat-item">
            <span class="stat-item-badge" style="background: var(--primary-color); color: #000; font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px; display: inline-block; margin-bottom: 4px;">GOAL</span>
            <span class="stat-value" style="font-size: 16px;">${profile.goal}</span>
          </div>
        </div>

        <section style="margin-top: 48px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2 style="font-size: 20px; font-weight: 800; margin: 0;">打卡记录</h2>
            <span style="font-size: 12px; font-weight: 600; color: var(--text-dim);">最近 5 条</span>
          </div>
          
          <div id="checkins-list">
            ${checkins.length === 0 ? `
              <div style="background: var(--glass-bg); border: 1px dashed var(--glass-border); border-radius: 20px; padding: 40px 20px; text-align: center;">
                <div style="font-size: 32px; margin-bottom: 12px; opacity: 0.5;">🧘‍♂️</div>
                <p style="color: var(--text-dim); font-size: 14px;">完成第一次训练后开启统计</p>
              </div>
            ` : checkins.slice(0, 5).map((item: CheckIn) => `
              <div class="card" style="padding: 16px; margin-bottom: 12px; background: rgba(255,255,255,0.02); display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <div style="font-weight: 700; font-size: 14px;">${item.goal}训练 | 60s</div>
                  <div style="font-size: 12px; color: var(--text-dim); margin-top: 4px;">${item.date}</div>
                </div>
                <div style="text-align: right;">
                  <div style="color: var(--primary-color); font-weight: 800; font-size: 18px;">+${item.kcal}</div>
                  <div style="font-size: 10px; color: var(--text-dim);">KCAL</div>
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    document.getElementById('btn-start')?.addEventListener('click', () => {
      this.goToTraining();
    });

    document.getElementById('edit-profile')?.addEventListener('click', () => {
      this.renderProfileForm(true);
    });
  }

  private goToTraining() {
    const plan = TrainingEngine.generatePlan(this.userProfile!.id, this.userProfile!.goal);
    const trainingPage = new TrainingPage(this.appContainer, plan, () => {
      this.goToCompletion(plan);
    });
    trainingPage.render();
  }

  private goToCompletion(plan: TrainingPlan) {
    const kcal = DataService.estimateKcal(this.userProfile!.weight, this.userProfile!.goal);
    const completionPage = new CompletionPage(this.appContainer, kcal, plan.actions, async () => {
      const checkIn: CheckIn = {
        id: Math.random().toString(36).substring(7),
        date: new Date().toLocaleString(),
        duration: 60,
        kcal: kcal,
        goal: this.userProfile!.goal,
        actions: plan.actions.map((a: any) => a.name)
      };
      await DataService.saveCheckIn(checkIn);
      this.renderHome();
    });
    completionPage.render();
  }
}

new App();
