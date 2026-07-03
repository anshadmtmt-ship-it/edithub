import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Group, LinkItem, SortOption, LayoutView, Theme } from '../types';
import { storage } from '../storage';
import { useToast } from './ToastContext';

const normalizeAndGetFavicon = (urlStr: string) => {
  let cleanUrl = urlStr.trim();
  if (!/^https?:\/\//i.test(cleanUrl)) {
    cleanUrl = 'https://' + cleanUrl;
  }
  
  let hostname = '';
  try {
    const parsed = new URL(cleanUrl);
    hostname = parsed.hostname.replace('www.', '');
  } catch {
    hostname = cleanUrl.replace('https://', '').replace('http://', '').split('/')[0];
  }
  
  return {
    url: cleanUrl,
    hostname,
    faviconUrl: `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`,
  };
};

interface DashboardContextType {
  groups: Group[];
  links: LinkItem[];
  favorites: LinkItem[];
  activeGroupId: string;
  searchQuery: string;
  sortOption: SortOption;
  layoutView: LayoutView;
  theme: Theme;
  selectedLinkIds: string[];
  
  // Modals state
  isAddLinkOpen: boolean;
  isEditLinkOpen: boolean;
  linkToEdit: LinkItem | null;
  isAddGroupOpen: boolean;
  isEditGroupOpen: boolean;
  groupToEdit: Group | null;
  isCommandPaletteOpen: boolean;
  
  // Setters
  setSearchQuery: (q: string) => void;
  setSortOption: (opt: SortOption) => void;
  setLayoutView: (view: LayoutView) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setActiveGroupId: (id: string) => void;
  setSelectedLinkIds: (ids: string[]) => void;
  
  // Modal handlers
  openAddLink: () => void;
  closeAddLink: () => void;
  openEditLink: (link: LinkItem) => void;
  closeEditLink: () => void;
  openAddGroup: () => void;
  closeAddGroup: () => void;
  openEditGroup: (group: Group) => void;
  closeEditGroup: () => void;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;

  // Actions
  addLink: (link: Omit<LinkItem, 'id' | 'order' | 'dateAdded' | 'clicks'>) => Promise<void>;
  updateLink: (id: string, updates: Partial<LinkItem>) => Promise<void>;
  deleteLink: (id: string) => Promise<void>;
  incrementLinkClicks: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  reorderFavorites: (oldIndex: number, newIndex: number) => Promise<void>;
  reorderGroups: (oldIndex: number, newIndex: number) => Promise<void>;
  reorderLinks: (groupId: string, oldIndex: number, newIndex: number) => Promise<void>;
  moveLinks: (linkIds: string[], targetGroupId: string) => Promise<void>;
  
  addGroup: (group: Omit<Group, 'id' | 'order'>) => Promise<void>;
  updateGroup: (id: string, updates: Partial<Group>) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const DashboardProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { success, error } = useToast();
  
  // State
  const [groups, setGroups] = useState<Group[]>([]);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [favoritesOrder, setFavoritesOrder] = useState<string[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<SortOption>('favorites');
  const [layoutView, setLayoutView] = useState<LayoutView>('grid');
  const [theme, setThemeState] = useState<Theme>('dark');
  const [selectedLinkIds, setSelectedLinkIds] = useState<string[]>([]);
  
  // Modal states
  const [isAddLinkOpen, setIsAddLinkOpen] = useState(false);
  const [isEditLinkOpen, setIsEditLinkOpen] = useState(false);
  const [linkToEdit, setLinkToEdit] = useState<LinkItem | null>(null);
  const [isAddGroupOpen, setIsAddGroupOpen] = useState(false);
  const [isEditGroupOpen, setIsEditGroupOpen] = useState(false);
  const [groupToEdit, setGroupToEdit] = useState<Group | null>(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);


  // Load theme from localStorage on initial render
  useEffect(() => {
    const savedTheme = localStorage.getItem('edithub_theme') as Theme;
    if (savedTheme) {
      setThemeState(savedTheme);
      document.documentElement.classList.toggle('light', savedTheme === 'light');
    } else {
      // Default to dark mode luxury
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Fetch initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const loadedGroups = await storage.getGroups();
        const loadedLinks = await storage.getLinks();
        const loadedFavsOrder = await storage.getFavoritesOrder();
        
        // Sort by order field
        const sortedGroups = [...loadedGroups].sort((a, b) => a.order - b.order);
        
        // Ensure all loaded links have faviconUrl, hostname, createdAt, updatedAt
        let linksModified = false;
        const normalizedLoadedLinks = loadedLinks.map((l) => {
          if (!l.faviconUrl || !l.hostname) {
            const { url: normalizedUrl, hostname, faviconUrl } = normalizeAndGetFavicon(l.url);
            linksModified = true;
            return {
              ...l,
              url: normalizedUrl,
              hostname,
              faviconUrl,
              createdAt: l.createdAt || l.dateAdded || new Date().toISOString(),
              updatedAt: l.updatedAt || new Date().toISOString(),
            };
          }
          return l;
        });

        if (linksModified) {
          await storage.saveLinks(normalizedLoadedLinks);
        }

        const sortedLinks = [...normalizedLoadedLinks].sort((a, b) => a.order - b.order);
        
        setGroups(sortedGroups);
        setLinks(sortedLinks);
        setFavoritesOrder(loadedFavsOrder);
        
        if (sortedGroups.length > 0) {
          setActiveGroupId(sortedGroups[0].id);
        }
      } catch (err) {
        error('Failed to load dashboard data.');
      }
    };
    loadInitialData();
  }, [error]);

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('edithub_theme', newTheme);
    document.documentElement.classList.toggle('light', newTheme === 'light');
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  // Modal Handlers
  const openAddLink = () => setIsAddLinkOpen(true);
  const closeAddLink = () => setIsAddLinkOpen(false);
  const openEditLink = (link: LinkItem) => {
    setLinkToEdit(link);
    setIsEditLinkOpen(true);
  };
  const closeEditLink = () => {
    setLinkToEdit(null);
    setIsEditLinkOpen(false);
  };
  const openAddGroup = () => setIsAddGroupOpen(true);
  const closeAddGroup = () => setIsAddGroupOpen(false);
  const openEditGroup = (group: Group) => {
    setGroupToEdit(group);
    setIsEditGroupOpen(true);
  };
  const closeEditGroup = () => {
    setGroupToEdit(null);
    setIsEditGroupOpen(false);
  };
  const openCommandPalette = () => setIsCommandPaletteOpen(true);
  const closeCommandPalette = () => setIsCommandPaletteOpen(false);

  // Computed favorites
  const favorites = React.useMemo(() => {
    const favoriteLinks = links.filter((l) => l.favorite);
    // Sort according to favoritesOrder
    const sortedFavs = [...favoriteLinks].sort((a, b) => {
      const idxA = favoritesOrder.indexOf(a.id);
      const idxB = favoritesOrder.indexOf(b.id);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
    return sortedFavs;
  }, [links, favoritesOrder]);

  // Add Link
  const addLink = async (newLinkData: Omit<LinkItem, 'id' | 'order' | 'dateAdded' | 'clicks'>) => {
    try {
      const groupLinks = links.filter((l) => l.groupId === newLinkData.groupId);
      const newOrder = groupLinks.length;
      const newId = 'link-' + Math.random().toString(36).substring(2, 9);
      
      const { url: normalizedUrl, hostname, faviconUrl } = normalizeAndGetFavicon(newLinkData.url);
      const now = new Date().toISOString();

      const newLink: LinkItem = {
        ...newLinkData,
        url: normalizedUrl,
        id: newId,
        order: newOrder,
        dateAdded: now,
        clicks: 0,
        hostname,
        faviconUrl,
        createdAt: now,
        updatedAt: now,
      };

      const updatedLinks = [...links, newLink];
      setLinks(updatedLinks);
      await storage.saveLinks(updatedLinks);

      if (newLink.favorite) {
        const updatedFavs = [...favoritesOrder, newId];
        setFavoritesOrder(updatedFavs);
        await storage.saveFavoritesOrder(updatedFavs);
      }

      success(`Added "${newLink.title}" to ${groups.find(g => g.id === newLink.groupId)?.name || 'category'}`);
    } catch {
      error('Failed to add link.');
    }
  };

  // Update Link
  const updateLink = async (id: string, updates: Partial<LinkItem>) => {
    try {
      const originalLink = links.find((l) => l.id === id);
      if (!originalLink) return;

      const now = new Date().toISOString();
      const finalUpdates = { ...updates, updatedAt: now };

      // If URL changes, fetch the new favicon and hostname
      if (updates.url !== undefined && updates.url.trim() !== originalLink.url.trim()) {
        const { url: normalizedUrl, hostname, faviconUrl } = normalizeAndGetFavicon(updates.url);
        finalUpdates.url = normalizedUrl;
        finalUpdates.hostname = hostname;
        finalUpdates.faviconUrl = faviconUrl;
      }

      const updatedLinks = links.map((l) => {
        if (l.id === id) {
          return { ...l, ...finalUpdates };
        }
        return l;
      });

      setLinks(updatedLinks);
      await storage.saveLinks(updatedLinks);

      // Handle favorite state change
      if (updates.favorite !== undefined) {
        if (updates.favorite && !favoritesOrder.includes(id)) {
          const updatedFavs = [...favoritesOrder, id];
          setFavoritesOrder(updatedFavs);
          await storage.saveFavoritesOrder(updatedFavs);
          success(`Added "${originalLink.title}" to Favorites`);
        } else if (!updates.favorite && favoritesOrder.includes(id)) {
          const updatedFavs = favoritesOrder.filter((fid) => fid !== id);
          setFavoritesOrder(updatedFavs);
          await storage.saveFavoritesOrder(updatedFavs);
          success(`Removed "${originalLink.title}" from Favorites`);
        }
      } else {
        success(`Updated "${originalLink.title}"`);
      }
    } catch {
      error('Failed to update link.');
    }
  };

  // Undo delete link
  const undoDeleteLink = useCallback(async (linkToRestore: LinkItem, originalFavOrder: string[]) => {
    try {
      setLinks((prev) => {
        const restored = [...prev, linkToRestore].sort((a, b) => a.order - b.order);
        storage.saveLinks(restored);
        return restored;
      });
      setFavoritesOrder(originalFavOrder);
      await storage.saveFavoritesOrder(originalFavOrder);
      success(`Restored "${linkToRestore.title}"`);
    } catch {
      error('Failed to restore link.');
    }
  }, [success, error]);

  // Delete Link
  const deleteLink = async (id: string) => {
    try {
      const target = links.find((l) => l.id === id);
      if (!target) return;


      const updatedLinks = links.filter((l) => l.id !== id);
      setLinks(updatedLinks);
      await storage.saveLinks(updatedLinks);

      const updatedFavs = favoritesOrder.filter((fid) => fid !== id);
      setFavoritesOrder(updatedFavs);
      await storage.saveFavoritesOrder(updatedFavs);

      // Trigger Toast with Undo action!
      success(`Deleted "${target.title}"`, {
        label: 'Undo',
        onClick: () => undoDeleteLink(target, favoritesOrder),
      });
    } catch {
      error('Failed to delete link.');
    }
  };

  // Increment Click Count
  const incrementLinkClicks = async (id: string) => {
    try {
      const updatedLinks = links.map((l) => {
        if (l.id === id) {
          return { ...l, clicks: l.clicks + 1 };
        }
        return l;
      });
      setLinks(updatedLinks);
      await storage.saveLinks(updatedLinks);
    } catch {}
  };

  // Toggle Favorite Shortcut
  const toggleFavorite = async (id: string) => {
    const link = links.find((l) => l.id === id);
    if (link) {
      await updateLink(id, { favorite: !link.favorite });
    }
  };

  // Reorder Favorites (Quick Access drag and drop)
  const reorderFavorites = async (oldIndex: number, newIndex: number) => {
    try {
      const nextOrder = [...favoritesOrder];
      const [removed] = nextOrder.splice(oldIndex, 1);
      nextOrder.splice(newIndex, 0, removed);
      
      setFavoritesOrder(nextOrder);
      await storage.saveFavoritesOrder(nextOrder);
    } catch {
      error('Failed to save favorites order.');
    }
  };

  // Reorder Groups (Sidebar drag and drop)
  const reorderGroups = async (oldIndex: number, newIndex: number) => {
    try {
      const nextGroups = [...groups];
      const [removed] = nextGroups.splice(oldIndex, 1);
      nextGroups.splice(newIndex, 0, removed);

      // Re-assign order numbers
      const updated = nextGroups.map((g, idx) => ({ ...g, order: idx }));
      setGroups(updated);
      await storage.saveGroups(updated);
    } catch {
      error('Failed to save group order.');
    }
  };

  // Reorder Links in Content Grid
  const reorderLinks = async (groupId: string, oldIndex: number, newIndex: number) => {
    try {
      const groupLinks = links.filter((l) => l.groupId === groupId);
      const otherLinks = links.filter((l) => l.groupId !== groupId);

      const [removed] = groupLinks.splice(oldIndex, 1);
      groupLinks.splice(newIndex, 0, removed);

      // Re-assign group orders
      const updatedGroupLinks = groupLinks.map((l, idx) => ({ ...l, order: idx }));
      const updated = [...otherLinks, ...updatedGroupLinks];
      
      setLinks(updated);
      await storage.saveLinks(updated);
    } catch {
      error('Failed to save link order.');
    }
  };

  // Move links to another group
  const moveLinks = async (linkIds: string[], targetGroupId: string) => {
    try {
      const targetGroup = groups.find((g) => g.id === targetGroupId);
      if (!targetGroup) return;

      const targetGroupLinks = links.filter((l) => l.groupId === targetGroupId);
      let startingOrder = targetGroupLinks.length;

      const updated = links.map((l) => {
        if (linkIds.includes(l.id)) {
          return { ...l, groupId: targetGroupId, order: startingOrder++ };
        }
        return l;
      });

      setLinks(updated);
      await storage.saveLinks(updated);
      setSelectedLinkIds([]);
      success(`Moved ${linkIds.length} item(s) to ${targetGroup.name}`);
    } catch {
      error('Failed to move links.');
    }
  };

  // Add Group
  const addGroup = async (newGroupData: Omit<Group, 'id' | 'order'>) => {
    try {
      const newId = 'group-' + Math.random().toString(36).substring(2, 9);
      const newGroup: Group = {
        ...newGroupData,
        id: newId,
        order: groups.length,
      };

      const updated = [...groups, newGroup];
      setGroups(updated);
      await storage.saveGroups(updated);
      setActiveGroupId(newId);
      success(`Group "${newGroup.name}" created`);
    } catch {
      error('Failed to create group.');
    }
  };

  // Update Group
  const updateGroup = async (id: string, updates: Partial<Group>) => {
    try {
      const original = groups.find((g) => g.id === id);
      if (!original) return;

      const updated = groups.map((g) => {
        if (g.id === id) {
          return { ...g, ...updates };
        }
        return g;
      });

      setGroups(updated);
      await storage.saveGroups(updated);
      success(`Updated group "${original.name}"`);
    } catch {
      error('Failed to update group.');
    }
  };

  // Undo delete group
  const undoDeleteGroup = useCallback(async (restoredGroup: Group, restoredLinks: LinkItem[]) => {
    try {
      setGroups((prev) => {
        const updated = [...prev, restoredGroup].sort((a, b) => a.order - b.order);
        storage.saveGroups(updated);
        return updated;
      });
      setLinks((prev) => {
        const updated = [...prev, ...restoredLinks];
        storage.saveLinks(updated);
        return updated;
      });
      setActiveGroupId(restoredGroup.id);
      success(`Restored group "${restoredGroup.name}"`);
    } catch {
      error('Failed to restore group.');
    }
  }, [success, error]);

  // Delete Group (and its links!)
  const deleteGroup = async (id: string) => {
    try {
      const target = groups.find((g) => g.id === id);
      if (!target) return;

      const groupLinks = links.filter((l) => l.groupId === id);

      const updatedGroups = groups.filter((g) => g.id !== id);
      const updatedLinks = links.filter((l) => l.groupId !== id);

      setGroups(updatedGroups);
      setLinks(updatedLinks);
      
      await storage.saveGroups(updatedGroups);
      await storage.saveLinks(updatedLinks);

      // Clean up favorites order
      const remainingFavs = favoritesOrder.filter((fid) => !groupLinks.map(l => l.id).includes(fid));
      setFavoritesOrder(remainingFavs);
      await storage.saveFavoritesOrder(remainingFavs);

      // Change active group if active was deleted
      if (activeGroupId === id && updatedGroups.length > 0) {
        setActiveGroupId(updatedGroups[0].id);
      }

      success(`Deleted group "${target.name}" and all its links`, {
        label: 'Undo',
        onClick: () => undoDeleteGroup(target, groupLinks),
      });
    } catch {
      error('Failed to delete group.');
    }
  };

  return (
    <DashboardContext.Provider
      value={{
        groups,
        links,
        favorites,
        activeGroupId,
        searchQuery,
        sortOption,
        layoutView,
        theme,
        selectedLinkIds,
        
        isAddLinkOpen,
        isEditLinkOpen,
        linkToEdit,
        isAddGroupOpen,
        isEditGroupOpen,
        groupToEdit,
        isCommandPaletteOpen,
        
        setSearchQuery,
        setSortOption,
        setLayoutView,
        setTheme,
        toggleTheme,
        setActiveGroupId,
        setSelectedLinkIds,
        
        openAddLink,
        closeAddLink,
        openEditLink,
        closeEditLink,
        openAddGroup,
        closeAddGroup,
        openEditGroup,
        closeEditGroup,
        openCommandPalette,
        closeCommandPalette,
        
        addLink,
        updateLink,
        deleteLink,
        incrementLinkClicks,
        toggleFavorite,
        reorderFavorites,
        reorderGroups,
        reorderLinks,
        moveLinks,
        
        addGroup,
        updateGroup,
        deleteGroup,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
