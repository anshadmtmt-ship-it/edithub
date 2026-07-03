import { StorageService } from './StorageService';
import { Group, LinkItem } from '../types';
import { INITIAL_GROUPS, INITIAL_LINKS, INITIAL_FAVORITES_ORDER } from '../constants/initialData';

const KEYS = {
  GROUPS: 'edithub_groups',
  LINKS: 'edithub_links',
  FAVORITES_ORDER: 'edithub_favorites_order',
};

export class LocalStorageService implements StorageService {
  async getGroups(): Promise<Group[]> {
    const raw = localStorage.getItem(KEYS.GROUPS);
    if (!raw) {
      await this.saveGroups(INITIAL_GROUPS);
      return INITIAL_GROUPS;
    }
    try {
      const parsed = JSON.parse(raw) as Group[];
      let changed = false;
      const merged = [...parsed];
      
      const normalizeName = (name: string) => name.trim().toLowerCase().replace(/\s+/g, '');
      
      for (const initGroup of INITIAL_GROUPS) {
        const initNorm = normalizeName(initGroup.name);
        const exists = merged.some(g => g.id === initGroup.id || normalizeName(g.name) === initNorm);
        if (!exists) {
          merged.push(initGroup);
          changed = true;
        }
      }
      
      if (changed) {
        // Recalculate orders to keep them sequential
        merged.forEach((g, idx) => {
          g.order = idx;
        });
        await this.saveGroups(merged);
      }
      return merged;
    } catch {
      return INITIAL_GROUPS;
    }
  }

  async saveGroups(groups: Group[]): Promise<void> {
    localStorage.setItem(KEYS.GROUPS, JSON.stringify(groups));
  }

  async getLinks(): Promise<LinkItem[]> {
    const raw = localStorage.getItem(KEYS.LINKS);
    if (!raw) {
      await this.saveLinks(INITIAL_LINKS);
      return INITIAL_LINKS;
    }
    try {
      const parsed = JSON.parse(raw) as LinkItem[];
      let changed = false;
      const merged = [...parsed];

      const normalizeUrlForComparison = (urlStr: string): string => {
        try {
          let clean = urlStr.trim().toLowerCase();
          if (!/^https?:\/\//i.test(clean)) {
            clean = 'https://' + clean;
          }
          const parsedUrl = new URL(clean);
          let host = parsedUrl.hostname.replace(/^www\./i, '');
          let path = parsedUrl.pathname.replace(/\/+$/, '');
          return host + path;
        } catch {
          return urlStr.trim().toLowerCase()
            .replace(/^https?:\/\//i, '')
            .replace(/^www\./i, '')
            .replace(/\/+$/, '');
        }
      };

      const normalizeNameForComparison = (name: string): string => {
        return name.trim().toLowerCase().replace(/\s+/g, '');
      };

      for (const initialLink of INITIAL_LINKS) {
        const initNormUrl = normalizeUrlForComparison(initialLink.url);
        const initNormName = normalizeNameForComparison(initialLink.title);
        
        const isDuplicate = merged.some(existing => {
          const extNormUrl = normalizeUrlForComparison(existing.url);
          const extNormName = normalizeNameForComparison(existing.title);
          return extNormUrl === initNormUrl || extNormName === initNormName || existing.id === initialLink.id;
        });

        if (!isDuplicate) {
          // Find max order in target group to place it at the end
          const groupLinks = merged.filter(l => l.groupId === initialLink.groupId);
          const maxOrder = groupLinks.reduce((max, l) => Math.max(max, l.order), -1);
          
          merged.push({
            ...initialLink,
            order: maxOrder + 1,
          });
          changed = true;
        }
      }

      if (changed) {
        await this.saveLinks(merged);
      }
      return merged;
    } catch {
      return INITIAL_LINKS;
    }
  }

  async saveLinks(links: LinkItem[]): Promise<void> {
    localStorage.setItem(KEYS.LINKS, JSON.stringify(links));
  }

  async getFavoritesOrder(): Promise<string[]> {
    const raw = localStorage.getItem(KEYS.FAVORITES_ORDER);
    if (!raw) {
      await this.saveFavoritesOrder(INITIAL_FAVORITES_ORDER);
      return INITIAL_FAVORITES_ORDER;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_FAVORITES_ORDER;
    }
  }

  async saveFavoritesOrder(order: string[]): Promise<void> {
    localStorage.setItem(KEYS.FAVORITES_ORDER, JSON.stringify(order));
  }
}
