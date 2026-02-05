import { Action, actionLibrary } from './actions';

export interface TrainingPlan {
    actions: Action[];
    date: string;
}

export class TrainingEngine {
    /**
     * Generates a 3-action plan based on goal and date
     * Uses seeded random to ensure same plan for same user/day
     */
    static generatePlan(userId: string, goal: string): TrainingPlan {
        const today = new Date().toISOString().split('T')[0];
        let currentSeed = this.createSeed(userId, today);

        // 1. Filter actions by goal tag
        const filteredActions = actionLibrary.filter(action => action.tags.includes(goal));
        const pool = filteredActions.length >= 3 ? filteredActions : actionLibrary;

        // 2. Seeded shuffle and pick first 3
        const shuffled = [...pool].sort(() => this.seededRandom(currentSeed++) - 0.5);

        return {
            actions: shuffled.slice(0, 3),
            date: today
        };
    }

    private static createSeed(userId: string, date: string): number {
        const str = userId + date;
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = (hash << 5) - hash + str.charCodeAt(i);
            hash |= 0;
        }
        return Math.abs(hash);
    }

    private static seededRandom(seed: number): number {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    }
}
