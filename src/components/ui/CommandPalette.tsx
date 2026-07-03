import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Link, Folder, Sun, Moon, Plus, Grid, List } from 'lucide-react';
import { useDashboard } from '../../contexts/DashboardContext';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    closeCommandPalette,
    groups,
    links,
    setTheme,
    setActiveGroupId,
    setLayoutView,
    openAddLink,
    openAddGroup,
  } = useDashboard();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);


  // Focus input when opened
  useEffect(() => {
    if (isCommandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isCommandPaletteOpen]);

  // Handle keys for navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeCommandPalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    }
  };

  // Define commands list
  const commands = [
    {
      id: 'cmd-add-link',
      title: 'Add New Link',
      subtitle: 'Create a new tool shortcut',
      category: 'Actions',
      icon: <Plus className="w-4 h-4 text-neutral-400" />,
      shortcut: '⌘N',
      action: () => {
        closeCommandPalette();
        openAddLink();
      },
    },
    {
      id: 'cmd-add-group',
      title: 'Add New Category',
      subtitle: 'Create a new category folder',
      category: 'Actions',
      icon: <Plus className="w-4 h-4 text-neutral-400" />,
      shortcut: '⌘⇧G',
      action: () => {
        closeCommandPalette();
        openAddGroup();
      },
    },
    {
      id: 'cmd-theme-dark',
      title: 'Switch to Dark Theme',
      subtitle: 'Enable luxury dark mode style',
      category: 'Preferences',
      icon: <Moon className="w-4 h-4 text-neutral-400" />,
      shortcut: '',
      action: () => {
        closeCommandPalette();
        setTheme('dark');
      },
    },
    {
      id: 'cmd-theme-light',
      title: 'Switch to Light Theme',
      subtitle: 'Enable clean luxury cream style',
      category: 'Preferences',
      icon: <Sun className="w-4 h-4 text-neutral-400" />,
      shortcut: '',
      action: () => {
        closeCommandPalette();
        setTheme('light');
      },
    },
    {
      id: 'cmd-layout-grid',
      title: 'View Layout: Grid',
      subtitle: 'Display links as grid cards',
      category: 'View',
      icon: <Grid className="w-4 h-4 text-neutral-400" />,
      shortcut: '',
      action: () => {
        closeCommandPalette();
        setLayoutView('grid');
      },
    },
    {
      id: 'cmd-layout-list',
      title: 'View Layout: List',
      subtitle: 'Display links as rows',
      category: 'View',
      icon: <List className="w-4 h-4 text-neutral-400" />,
      shortcut: '',
      action: () => {
        closeCommandPalette();
        setLayoutView('list');
      },
    },
  ];

  // Map groups to command actions
  const groupCommands = groups.map((g) => ({
    id: `group-${g.id}`,
    title: `Go to Category: ${g.name}`,
    subtitle: 'Navigate to category view',
    category: 'Categories',
    icon: <Folder className="w-4 h-4 text-neutral-400" />,
    shortcut: '',
    action: () => {
      closeCommandPalette();
      setActiveGroupId(g.id);
    },
  }));

  // Map links to commands
  const linkCommands = links.map((l) => ({
    id: `link-${l.id}`,
    title: l.title,
    subtitle: l.url,
    category: 'Links',
    icon: <Link className="w-4 h-4 text-neutral-400" />,
    shortcut: '⏎',
    action: () => {
      closeCommandPalette();
      window.open(l.url, '_blank');
    },
  }));

  const allItems = [...commands, ...groupCommands, ...linkCommands];

  const filteredItems = allItems.filter((item) => {
    const searchStr = `${item.title} ${item.subtitle} ${item.category}`.toLowerCase();
    return searchStr.includes(query.toLowerCase());
  });

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[15vh]">
          {/* Backdrop blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCommandPalette}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Palette container */}
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0, scale: 0.96, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="w-full max-w-xl glass-modal rounded-2xl overflow-hidden shadow-2xl z-10 border border-border-theme flex flex-col max-h-[50vh]"
            onKeyDown={handleKeyDown}
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-4 border-b border-border-theme bg-bg-secondary/20">
              <Search className="w-5 h-5 text-text-theme-muted flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Search tools, groups, preferences, or actions..."
                className="w-full bg-transparent border-0 text-sm text-text-theme-primary placeholder-text-theme-muted focus:outline-none focus:ring-0"
              />
              <span className="text-[10px] bg-btn-sec-bg text-text-theme-secondary px-2 py-1 rounded font-mono border border-border-theme">
                ESC
              </span>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto py-2">
              {filteredItems.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-sm text-text-theme-secondary">No results found for "{query}"</p>
                  <p className="text-xs text-text-theme-muted mt-1">Try searching for "theme", "link", or "add"</p>
                </div>
              ) : (
                <div className="space-y-2 px-2">
                  {filteredItems.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <button
                        key={item.id}
                        onClick={item.action}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full px-3.5 py-3 rounded-xl flex items-center justify-between transition-all text-left ${
                          isSelected
                            ? 'bg-accent-theme/10 text-text-theme-primary border border-accent-theme/20'
                            : 'bg-transparent text-text-theme-secondary border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`p-2 rounded-lg ${isSelected ? 'bg-accent-theme/20 text-accent-theme' : 'bg-btn-sec-bg'}`}>
                            {item.icon}
                          </div>
                          <div className="truncate">
                            <p className="text-sm font-medium text-text-theme-primary">
                              {item.title}
                            </p>
                            <p className="text-xs text-text-theme-muted truncate mt-0.5">{item.subtitle}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-text-theme-muted bg-bg-app px-2 py-0.5 rounded border border-border-theme uppercase">
                            {item.category}
                          </span>
                          {item.shortcut && (
                            <kbd className="text-[10px] font-mono text-text-theme-secondary bg-btn-sec-bg px-2 py-0.5 rounded border border-border-theme">
                              {item.shortcut}
                            </kbd>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 bg-bg-secondary border-t border-border-theme flex items-center justify-between text-[10px] text-text-theme-muted">
              <div className="flex items-center gap-2 font-mono">
                <span>↑↓ Navigate</span>
                <span>•</span>
                <span>Enter Open</span>
              </div>
              <div>
                <span>Press ⌘K to close</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
