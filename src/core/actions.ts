export interface Action {
    id: string;
    name: string;
    intensity: 'low' | 'medium' | 'high';
    tags: string[];
    description?: string; // 动作描述，用于 UI 展示
}

export const actionLibrary: Action[] = [
    { id: '1', name: '原地踏步', intensity: 'low', tags: ['减脂', '体能'], description: '核心收紧，大腿抬平，保持呼吸节奏。' },
    { id: '2', name: '开合跳', intensity: 'medium', tags: ['减脂', '体能'], description: '四肢同步开合，轻盈落地，高效燃脂。' },
    { id: '3', name: '深蹲', intensity: 'medium', tags: ['增肌', '塑形'], description: '重心后移，挺胸收腹，感受臀腿发力。' },
    { id: '4', name: '臀桥', intensity: 'low', tags: ['塑形', '增肌'], description: '背部贴地，臀部挺起，顶峰收缩一秒。' },
    { id: '5', name: '平板支撑', intensity: 'medium', tags: ['塑形', '体能'], description: '身体成一直线，肘部支撑，专注核心耐力。' },
    { id: '6', name: '登山跑', intensity: 'high', tags: ['减脂', '体能'], description: '模拟快速爬山，双腿交替，引爆心率。' },
    { id: '7', name: '跪姿俯卧撑', intensity: 'medium', tags: ['增肌', '塑形'], description: '双膝触地，胸部下压，塑造上肢线条。' },
    { id: '8', name: '仰卧卷腹', intensity: 'medium', tags: ['塑形'], description: '下背部贴地，挤压腹肌，避免颈部发力。' },
    { id: '9', name: '弓步蹲', intensity: 'medium', tags: ['增肌', '减脂'], description: '双脚交替前跨，垂直下蹲，增强稳定性。' },
    { id: '10', name: '侧平板', intensity: 'medium', tags: ['塑形'], description: '侧向支撑，身体挺直，强化侧腹力量。' }
];
