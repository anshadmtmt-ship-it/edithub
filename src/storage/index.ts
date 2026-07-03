import { LocalStorageService } from './LocalStorageService';
import { StorageService } from './StorageService';

export const storage: StorageService = new LocalStorageService();
export * from './StorageService';
