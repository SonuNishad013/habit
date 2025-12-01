import { MMKV, createMMKV } from 'react-native-mmkv';

// Storage interface for dependency injection and testing
export interface IStorage {
    set(key: string, value: string | number | boolean): void;
    getString(key: string): string | undefined;
    getNumber(key: string): number | undefined;
    getBoolean(key: string): boolean | undefined;
    delete(key: string): void;
    clearAll(): void;
    getAllKeys(): string[];
}

// MMKV storage adapter
class MMKVStorage implements IStorage {
    private storage: MMKV;

    constructor() {
        this.storage = createMMKV();
    }

    set(key: string, value: string | number | boolean): void {
        this.storage.set(key, value);
    }

    getString(key: string): string | undefined {
        return this.storage.getString(key);
    }

    getNumber(key: string): number | undefined {
        return this.storage.getNumber(key);
    }

    getBoolean(key: string): boolean | undefined {
        return this.storage.getBoolean(key);
    }

    delete(key: string): void {
        this.storage.delete(key);
    }

    clearAll(): void {
        this.storage.clearAll();
    }

    getAllKeys(): string[] {
        return this.storage.getAllKeys();
    }

    // Helper methods for JSON serialization
    setObject<T>(key: string, value: T): void {
        this.set(key, JSON.stringify(value));
    }

    getObject<T>(key: string): T | undefined {
        const value = this.getString(key);
        if (!value) return undefined;
        try {
            return JSON.parse(value) as T;
        } catch {
            return undefined;
        }
    }
}

// Export singleton instance
export const storage = new MMKVStorage();
