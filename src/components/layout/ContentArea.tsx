import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, Grid, List, Plus, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { useDashboard } from '../../contexts/DashboardContext';
import { IconRenderer } from '../ui/IconRenderer';
import { LinkCard } from '../cards/LinkCard';
import { SortOption } from '../../types';
import { colorMap } from '../../utils/colors';
import { ContextMenu, ContextMenuItem } from '../ui/ContextMenu';

// Dnd Kit Imports
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export const ContentArea: React.FC = () => {
  const {
    groups,
    links,
    activeGroupId,
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    layoutView,
    setLayoutView,
    openAddLink,
    openEditGroup,
    deleteGroup,
    reorderLinks,
  } = useDashboard();

  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isGroupMenuOpen, setIsGroupMenuOpen] = useState(false);
  const [groupMenuCoords, setGroupMenuCoords] = useState({ x: 0, y: 0 });

  // Set up dnd-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Get active group
  const activeGroup = groups.find((g) => g.id === activeGroupId) || groups[0];

  if (!activeGroup) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
        <h3 className="text-lg font-bold text-neutral-300">No categories found</h3>
        <p className="text-sm text-neutral-500 mt-1">Create a group in the sidebar to get started.</p>
      </div>
    );
  }

  const groupColor = colorMap[activeGroup.color] || colorMap.yellow;

  // Filter links for active group
  const activeGroupLinks = links.filter((l) => l.groupId === activeGroup.id);

  // Search filter
  const searchedLinks = activeGroupLinks.filter((link) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      link.title.toLowerCase().includes(q) ||
      link.url.toLowerCase().includes(q)
    );
  });

  // Sort filter
  const sortedLinks = [...searchedLinks].sort((a, b) => {
    switch (sortOption) {
      case 'a-z':
        return a.title.localeCompare(b.title);
      case 'z-a':
        return b.title.localeCompare(a.title);
      case 'newest':
        return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
      case 'oldest':
        return new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime();
      case 'popular':
        return b.clicks - a.clicks;
      case 'favorites':
      default:
        // Prioritize favorites first, then maintain natural order
        if (a.favorite && !b.favorite) return -1;
        if (!a.favorite && b.favorite) return 1;
        return a.order - b.order;
    }
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = activeGroupLinks.findIndex((l) => l.id === active.id);
      const newIndex = activeGroupLinks.findIndex((l) => l.id === over.id);
      reorderLinks(activeGroup.id, oldIndex, newIndex);
    }
  };

  const handleGroupMenuClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    setGroupMenuCoords({ x: rect.left, y: rect.bottom + 5 });
    setIsGroupMenuOpen(true);
  };

  const groupMenuItems: ContextMenuItem[] = [
    {
      label: 'Edit Category',
      icon: <Edit2 className="w-3.5 h-3.5" />,
      onClick: () => openEditGroup(activeGroup),
    },
    {
      label: 'Delete Category',
      icon: <Trash2 className="w-3.5 h-3.5 text-red-500" />,
      onClick: () => deleteGroup(activeGroup.id),
      destructive: true,
    },
  ];

  const sortOptionsList: { value: SortOption; label: string }[] = [
    { value: 'favorites', label: 'Pinned & Custom Order' },
    { value: 'a-z', label: 'Name (A-Z)' },
    { value: 'z-a', label: 'Name (Z-A)' },
    { value: 'popular', label: 'Most Used / Popular' },
    { value: 'newest', label: 'Newest Added' },
    { value: 'oldest', label: 'Oldest Added' },
  ];

  // Drag is allowed only when sorting is 'favorites' (default) and search query is empty
  const isDragAllowed = sortOption === 'favorites' && searchQuery.trim() === '';

  // Active Group description mapping (or default)
  const groupDescriptions: Record<string, string> = {
    'group-bg-removal': 'Remove backgrounds from images easily.',
    'group-image-editing': 'Full-featured online image editors and visual tools.',
    'group-video-editing': 'Trim, stitch, crop, or generate video streams online.',
    'group-ai-tools': 'Leverage machine learning for copywriting, generation and coding.',
    'group-fonts': 'Download or discover typography assets and font faces.',
    'group-stock-assets': 'Royalty-free high-definition photo stocks and vector templates.',
  };

  const activeDescription = groupDescriptions[activeGroup.id] || 'Organize your tools by category.';

  return (
    <div className="flex-1 flex flex-col gap-6">
      
      {/* Group Detail Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl glass-panel relative">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {/* Large category icon */}
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${groupColor.iconBg}`}>
            <IconRenderer name={activeGroup.icon} className="w-6 h-6" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold font-heading text-text-theme-primary m-0 leading-none select-none">
                {activeGroup.name}
              </h2>
              {/* Count Badge */}
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${groupColor.badge}`}>
                {activeGroupLinks.length}
              </span>
            </div>
            <p className="text-xs text-text-theme-muted font-medium tracking-wide mt-1.5 leading-relaxed">
              {activeDescription}
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2.5 self-end sm:self-center">
          <button
            onClick={openAddLink}
            className="flex items-center gap-1.5 px-4 py-2 border border-border-theme hover:border-border-theme-hover hover:bg-[#FFD21F]/10 text-accent-theme rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5px]" />
            <span>Add Link</span>
          </button>

          <button
            onClick={handleGroupMenuClick}
            className="p-2 border border-border-theme hover:border-border-theme-hover hover:bg-btn-sec-hover-bg text-text-theme-secondary hover:text-text-theme-primary rounded-xl transition-all cursor-pointer"
            title="Category options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Toolbar Filters: Search, Sort, View Toggle */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full">
        {/* Search Input */}
        <div className="relative w-full sm:max-w-xs group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-theme-muted group-focus-within:text-accent-theme transition-colors pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search links..."
            className="w-full pl-10 pr-4 py-2.5 bg-input-theme-bg border border-border-theme rounded-xl text-xs text-text-theme-primary placeholder-text-theme-muted focus:outline-none focus:ring-1 focus:ring-accent-theme focus:border-accent-theme hover:border-border-theme-hover transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-text-theme-muted hover:text-text-theme-primary font-bold bg-bg-app border border-border-theme px-1.5 py-0.5 rounded cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Sort and Layout selector */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
          {/* Sort Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="flex items-center gap-2 px-4 py-2.5 border border-border-theme bg-btn-sec-bg hover:bg-btn-sec-hover-bg rounded-xl text-xs font-semibold text-text-theme-secondary hover:text-text-theme-primary transition-all cursor-pointer select-none"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Sort</span>
            </button>

            {/* Sort Menu Options */}
            <AnimatePresence>
              {isSortOpen && (
                <>
                  {/* Click overlay */}
                  <div className="fixed inset-0 z-10" onClick={() => setIsSortOpen(false)} />
                  
                  <div className="absolute right-0 mt-2 w-48 rounded-xl bg-bg-secondary/95 backdrop-blur-xl border border-border-theme shadow-2xl p-1 z-20">
                    {sortOptionsList.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          setSortOption(opt.value);
                          setIsSortOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-lg text-left text-xs font-medium transition-colors flex items-center justify-between ${
                          sortOption === opt.value
                            ? 'bg-accent-theme/10 text-accent-theme'
                            : 'text-text-theme-secondary hover:text-text-theme-primary hover:bg-btn-sec-hover-bg'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {sortOption === opt.value && <span className="w-1.5 h-1.5 rounded-full bg-[#FFD21F]" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Separator line */}
          <div className="h-6 w-px bg-border-theme hidden sm:block" />

          {/* Grid/List layout toggle */}
          <div className="flex items-center bg-bg-app p-1 rounded-xl border border-border-theme">
            <button
              onClick={() => setLayoutView('grid')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                layoutView === 'grid'
                  ? 'bg-btn-sec-hover-bg text-accent-theme'
                  : 'text-text-theme-muted hover:text-text-theme-primary'
              }`}
              title="Grid View"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLayoutView('list')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                layoutView === 'list'
                  ? 'bg-btn-sec-hover-bg text-accent-theme'
                  : 'text-text-theme-muted hover:text-text-theme-primary'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Link Cards */}
      <div className="flex-1">
        {sortedLinks.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-theme bg-bg-secondary/10 px-4 text-center">
            <h4 className="text-sm font-bold text-text-theme-secondary">No links found</h4>
            <p className="text-xs text-text-theme-muted mt-1 max-w-xs">
              {searchQuery
                ? 'No items match your active search filter.'
                : 'Click "+ Add Link" below to add editing tools to this category.'}
            </p>
            {!searchQuery && (
              <button
                onClick={openAddLink}
                className="mt-4 px-4 py-2 bg-[#FFD21F] text-black font-semibold text-xs rounded-lg hover:bg-[#FFD21F]/90 transition-all active:scale-95 shadow-md shadow-[#FFD21F]/5 cursor-pointer"
              >
                Add Your First Link
              </button>
            )}
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sortedLinks.map((l) => l.id)}
              strategy={rectSortingStrategy}
            >
              <div
                className={
                  layoutView === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-3.5'
                    : 'flex flex-col gap-3.5'
                }
              >
                {sortedLinks.map((link) => {
                  if (isDragAllowed) {
                    return (
                      <SortableLinkItemWrapper key={link.id} id={link.id}>
                        <LinkCard link={link} layout={layoutView} />
                      </SortableLinkItemWrapper>
                    );
                  }
                  return <LinkCard key={link.id} link={link} layout={layoutView} />;
                })}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {/* Large Add Link dashed row spanning the bottom */}
        <div className="mt-4">
          <button
            onClick={openAddLink}
            className="w-full flex items-center justify-center gap-1.5 p-4.5 border border-dashed border-border-theme hover:border-border-theme-hover hover:bg-[#FFD21F]/10 text-text-theme-secondary hover:text-accent-theme rounded-2xl text-sm font-bold transition-all duration-300 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5px]" />
            <span>Add Link</span>
          </button>
        </div>
      </div>

      {/* Category settings context menu */}
      <ContextMenu
        x={groupMenuCoords.x}
        y={groupMenuCoords.y}
        isOpen={isGroupMenuOpen}
        onClose={() => setIsGroupMenuOpen(false)}
        items={groupMenuItems}
      />
    </div>
  );
};

// --- Sortable link item wrapper ---
interface SortableLinkItemWrapperProps {
  id: string;
  children: React.ReactNode;
}

const SortableLinkItemWrapper: React.FC<SortableLinkItemWrapperProps> = ({ id, children }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 20 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
      {children}
    </div>
  );
};
