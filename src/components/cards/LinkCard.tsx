import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, MoreVertical, Edit2, Copy, Trash2, FolderSymlink } from 'lucide-react';
import { useDashboard } from '../../contexts/DashboardContext';
import { BrandLogoRenderer } from '../ui/BrandLogoRenderer';
import { LinkItem } from '../../types';
import { ContextMenu, ContextMenuItem } from '../ui/ContextMenu';

interface LinkCardProps {
  link: LinkItem;
  layout: 'grid' | 'list';
}

export const LinkCard: React.FC<LinkCardProps> = ({ link, layout }) => {
  const {
    groups,
    deleteLink,
    incrementLinkClicks,
    toggleFavorite,
    openEditLink,
    addLink,
    moveLinks,
  } = useDashboard();

  // Context Menu State
  const [menuCoords, setMenuCoords] = useState({ x: 0, y: 0 });
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuCoords({ x: e.clientX, y: e.clientY });
    setIsMenuOpen(true);
  };

  const handleOptionsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuCoords({ x: rect.left, y: rect.bottom + 5 });
    setIsMenuOpen(true);
  };

  const handleCardClick = () => {
    incrementLinkClicks(link.id);
    window.open(link.url, '_blank');
  };

  const handleDuplicate = () => {
    addLink({
      title: `${link.title} (Copy)`,
      url: link.url,
      groupId: link.groupId,
      favorite: link.favorite,
    });
  };

  // Generate context menu items
  const menuItems: ContextMenuItem[] = [
    {
      label: 'Edit Tool',
      icon: <Edit2 className="w-3.5 h-3.5" />,
      onClick: () => openEditLink(link),
    },
    {
      label: link.favorite ? 'Remove Favorite' : 'Mark Favorite',
      icon: <Star className={`w-3.5 h-3.5 ${link.favorite ? 'fill-[#FFD21F] text-[#FFD21F]' : ''}`} />,
      onClick: () => toggleFavorite(link.id),
    },
    {
      label: 'Duplicate Tool',
      icon: <Copy className="w-3.5 h-3.5" />,
      onClick: handleDuplicate,
    },
    {
      label: 'Move to Category',
      icon: <FolderSymlink className="w-3.5 h-3.5" />,
      onClick: () => {},
      submenu: groups
        .filter((g) => g.id !== link.groupId)
        .map((g) => ({
          label: g.name,
          onClick: () => moveLinks([link.id], g.id),
        })),
    },
    {
      label: 'Delete Tool',
      icon: <Trash2 className="w-3.5 h-3.5" />,
      onClick: () => deleteLink(link.id),
      destructive: true,
    },
  ];

  // Extract clean domain for display
  const getDisplayDomain = (urlStr: string) => {
    try {
      const url = new URL(urlStr);
      return url.hostname.replace('www.', '');
    } catch {
      return urlStr.replace('https://', '').replace('http://', '').split('/')[0];
    }
  };

  const isList = layout === 'list';

  return (
    <div onContextMenu={handleContextMenu} className="relative">
      <motion.div
        onClick={handleCardClick}
        whileHover={{
          y: -4,
          scale: 1.01,
          borderColor: 'rgba(255, 210, 31, 0.2)',
          boxShadow: '0 12px 30px var(--shadow), 0 0 0 1px rgba(255, 210, 31, 0.05) inset',
        }}
        whileTap={{ scale: 0.99 }}
        className={`group flex items-center justify-between p-4.5 rounded-2xl border border-border-theme bg-bg-card/40 hover:bg-bg-card-hover/30 backdrop-blur cursor-pointer transition-all select-none ${
          isList ? 'w-full' : ''
        }`}
      >
        {/* Left Section: Logo & Text */}
        <div className="flex items-center gap-4 min-w-0">
          {/* Logo container with micro-hover rotate */}
          <motion.div
            whileHover={{ rotate: 6, scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 300, damping: 10 }}
            className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center bg-bg-secondary border border-border-theme group-hover:border-border-theme-hover"
          >
            <BrandLogoRenderer title={link.title} url={link.url} className="w-7 h-7" />
          </motion.div>

          {/* Titles */}
          <div className="min-w-0">
            <h4 className="text-sm sm:text-base font-bold text-text-theme-primary transition-colors truncate font-heading leading-tight">
              {link.title}
            </h4>
            <span className="text-[11px] sm:text-xs text-text-theme-muted font-medium truncate block mt-1 tracking-wide">
              {getDisplayDomain(link.url)}
            </span>
          </div>
        </div>

        {/* Right Section: Favorite & Menu Buttons */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Favorite Star */}
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(link.id);
            }}
            className="p-2 rounded-lg text-text-theme-muted hover:text-text-theme-primary hover:bg-btn-sec-hover-bg transition-colors cursor-pointer"
            title={link.favorite ? 'Remove Favorite' : 'Add Favorite'}
          >
            <motion.div
              animate={link.favorite ? { scale: [1, 1.25, 1], rotate: [0, 15, 0] } : { scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 10 }}
            >
              <Star
                className={`w-4.5 h-4.5 ${
                  link.favorite
                    ? 'fill-[#FFD21F] text-[#FFD21F] drop-shadow-[0_0_8px_rgba(255,210,31,0.5)]'
                    : 'text-text-theme-muted'
                }`}
              />
            </motion.div>
          </motion.button>

          {/* Options Menu Button */}
          <button
            onClick={handleOptionsClick}
            className="p-2 rounded-lg text-text-theme-muted hover:text-text-theme-primary hover:bg-btn-sec-hover-bg transition-all cursor-pointer"
            title="Options menu"
          >
            <MoreVertical className="w-4.5 h-4.5" />
          </button>
        </div>
      </motion.div>

      {/* Context Menu Overlay */}
      <ContextMenu
        x={menuCoords.x}
        y={menuCoords.y}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        items={menuItems}
      />
    </div>
  );
};
