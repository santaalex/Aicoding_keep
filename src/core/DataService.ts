export interface CheckIn {
    id: string;
    date: string;
    duration: number; // seconds
    kcal: number;
    goal: string;
    actions: string[];
}

export class DataService {
    private static STORAGE_KEY = 'keep_checkins';
    private static HAP_CONFIG = {
        appKey: '42b170d24402c80b',
        sign: 'NmVkZjNmNjBmNzVhZjhhMDc4ZmQxYWNkMTVjNDQ0NWMxMzI0ZTczOWQ3ZGZkNDhhMjU1ZjAyYTZhMDFiMTY2ZQ==',
        checkinTableId: '698496ac8a710ce758e3a647',
        profileTableId: '698496432c74f504706073b6',
        fields: {
            checkin: {
                userId: '698496ac8a710ce758e3a648',
                date: '69849721710440988101c53f',
                duration: '69849721710440988101c540',
                kcal: '69849721710440988101c541',
                plan: '69849721710440988101c542'
            },
            profile: {
                userId: '698496432c74f504706073b7',
                age: '698496a1f2646a05cbb6faa2',
                height: '698496a1f2646a05cbb6faa3',
                weight: '698496a1f2646a05cbb6faa4',
                goal: '698496a1f2646a05cbb6faa5'
            }
        },
        goalMap: {
            '减脂': 'eea5068f-1bec-4a8c-8040-a5283e71684d',
            '增肌': '2bd18400-0a5c-4783-a68d-694ccd3f026d',
            '塑形': '4a708484-926d-4e81-83b7-66809a252269',
            '体能': '712d8a0b-f4e5-4c09-a109-5743e2141003'
        } as Record<string, string>
    };

    static estimateKcal(weight: number, goal: string): number {
        const met = (goal === '减脂' || goal === '体能') ? 10 : 8;
        const kcal = met * weight * (1 / 60);
        return Math.round(kcal * 10) / 10;
    }

    static async saveProfile(profile: any): Promise<string | null> {
        const isUpdate = !!profile.rowId;

        try {
            if (isUpdate) {
                // 使用 V3 PATCH 接口更新行记录
                const response = await fetch(`/v3/app/worksheets/${this.HAP_CONFIG.profileTableId}/rows/${profile.rowId}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'HAP-Appkey': this.HAP_CONFIG.appKey,
                        'HAP-Sign': this.HAP_CONFIG.sign
                    },
                    body: JSON.stringify({
                        fields: [
                            { id: this.HAP_CONFIG.fields.profile.userId, value: profile.id },
                            { id: this.HAP_CONFIG.fields.profile.age, value: profile.age.toString() },
                            { id: this.HAP_CONFIG.fields.profile.height, value: profile.height.toString() },
                            { id: this.HAP_CONFIG.fields.profile.weight, value: profile.weight.toString() },
                            { id: this.HAP_CONFIG.fields.profile.goal, value: JSON.stringify([this.HAP_CONFIG.goalMap[profile.goal]]) }
                        ],
                        triggerWorkflow: true
                    })
                });
                const res = await response.json();
                // V3 返回格式包含 success 字段，rowId 在 data.id 中
                return res.success ? (res.data?.id || profile.rowId) : null;
            } else {
                // 首次新增仍使用 V2 addRow
                const response = await fetch('/v2/open/worksheet/addRow', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        appKey: this.HAP_CONFIG.appKey,
                        sign: this.HAP_CONFIG.sign,
                        worksheetId: this.HAP_CONFIG.profileTableId,
                        controls: [
                            { controlId: this.HAP_CONFIG.fields.profile.userId, value: profile.id },
                            { controlId: this.HAP_CONFIG.fields.profile.age, value: profile.age.toString() },
                            { controlId: this.HAP_CONFIG.fields.profile.height, value: profile.height.toString() },
                            { controlId: this.HAP_CONFIG.fields.profile.weight, value: profile.weight.toString() },
                            { controlId: this.HAP_CONFIG.fields.profile.goal, value: JSON.stringify([this.HAP_CONFIG.goalMap[profile.goal]]) }
                        ]
                    })
                });
                const res = await response.json();
                return res.data || null;
            }
        } catch (e) {
            console.error('HAP Profile Sync Error:', e);
            return null;
        }
    }

    static async saveCheckIn(checkIn: CheckIn): Promise<boolean> {
        // 1. 本地记录
        const history = this.getLocalCheckIns();
        history.unshift(checkIn);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history.slice(0, 50)));

        // 2. 同步到明道云
        try {
            const response = await fetch('/v2/open/worksheet/addRow', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    appKey: this.HAP_CONFIG.appKey,
                    sign: this.HAP_CONFIG.sign,
                    worksheetId: this.HAP_CONFIG.checkinTableId,
                    controls: [
                        { controlId: this.HAP_CONFIG.fields.checkin.userId, value: checkIn.id },
                        { controlId: this.HAP_CONFIG.fields.checkin.date, value: new Date().toISOString() },
                        { controlId: this.HAP_CONFIG.fields.checkin.duration, value: checkIn.duration.toString() },
                        { controlId: this.HAP_CONFIG.fields.checkin.kcal, value: checkIn.kcal.toString() },
                        { controlId: this.HAP_CONFIG.fields.checkin.plan, value: JSON.stringify(checkIn.actions) }
                    ]
                })
            });
            const res = await response.json();
            return res.data !== null;
        } catch (e) {
            console.error('HAP Sync Error:', e);
            return false;
        }
    }

    static getCheckIns(): CheckIn[] {
        return this.getLocalCheckIns();
    }

    private static getLocalCheckIns(): CheckIn[] {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    }
}
