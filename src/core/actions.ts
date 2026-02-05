export interface Action {
    id: string;
    name: string;
    intensity: 'low' | 'medium' | 'high';
    tags: string[];
}

export const actionLibrary: Action[] = [
    { id: '1', name: '原地踏步', intensity: 'low', tags: ['减脂', '体能'] },
    { id: '2', name: '开合跳', intensity: 'medium', tags: ['减脂', '体能'] },
    { id: '3', name: '深蹲', intensity: 'medium', tags: ['增肌', '塑形'] },
    { id: '4', name: '臀桥', intensity: 'low', tags: ['塑形', '增肌'] },
    { id: '5', name: '平板支撑', intensity: 'medium', tags: ['塑形', '体能'] },
    { id: '6', name: '登山跑', intensity: 'high', tags: ['减脂', '体能'] },
    { id: '7', name: '跪姿俯卧撑', intensity: 'medium', tags: ['增肌', '塑形'] },
    { id: '8', name: '仰卧卷腹', intensity: 'medium', tags: ['塑形'] },
    { id: '9', name: '弓步蹲', intensity: 'medium', tags: ['增肌', '减脂'] },
    { id: '10', name: '侧平板', intensity: 'medium', tags: ['塑形'] }
];
