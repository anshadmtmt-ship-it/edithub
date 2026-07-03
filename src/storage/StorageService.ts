import { Group, LinkItem } from '../types';

export interface StorageService {
  getGroups(): Promise<Group[]>;
  saveGroups(groups: Group[]): Promise<void>;
  getLinks(): Promise<LinkItem[]>;
  saveLinks(links: LinkItem[]): Promise<void>;
  getFavoritesOrder(): Promise<string[]>;
  saveFavoritesOrder(order: string[]): Promise<void>;
}
