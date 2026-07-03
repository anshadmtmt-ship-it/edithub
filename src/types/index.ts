export type Theme = 'dark' | 'light';

export interface Group {
  id: string;
  name: string;
  icon: string; // Lucide icon name, e.g., 'Layers', 'Image', etc.
  color: 'yellow' | 'purple' | 'pink' | 'green' | 'blue' | 'orange';
  order: number;
}

export interface LinkItem {
  id: string;
  groupId: string;
  title: string;
  url: string;
  favorite: boolean;
  order: number;
  dateAdded: string; // ISO string
  clicks: number;
  
  // New favicon and timestamp fields
  hostname?: string;
  faviconUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardState {
  groups: Group[];
  links: LinkItem[];
  favoritesOrder: string[]; // List of link IDs representing favorite order
}

export type SortOption = 'a-z' | 'z-a' | 'newest' | 'oldest' | 'favorites' | 'popular';
export type LayoutView = 'grid' | 'list';
