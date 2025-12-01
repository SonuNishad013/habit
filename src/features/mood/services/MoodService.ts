import { storage } from '@services/storage';
import { MoodEntry } from '../types';

const MOOD_KEY = 'mood_entries';

class MoodServiceClass {
    logMood(entry: Omit<MoodEntry, 'id' | 'loggedAt'>): MoodEntry {
        const entries = this.getMoodHistory();
        const newEntry: MoodEntry = {
            ...entry,
            id: Date.now().toString(),
            loggedAt: new Date().toISOString(),
        };

        entries.push(newEntry);
        storage.setObject(MOOD_KEY, entries);

        return newEntry;
    }

    getMoodHistory(): MoodEntry[] {
        return storage.getObject<MoodEntry[]>(MOOD_KEY) || [];
    }

    getMoodById(id: string): MoodEntry | undefined {
        const entries = this.getMoodHistory();
        return entries.find(e => e.id === id);
    }

    deleteMood(id: string): void {
        const entries = this.getMoodHistory();
        const filtered = entries.filter(e => e.id !== id);
        storage.setObject(MOOD_KEY, filtered);
    }
}

export const MoodService = new MoodServiceClass();
