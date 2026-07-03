import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X } from 'lucide-react';
import { useDashboard } from '../../contexts/DashboardContext';
import { BrandLogoRenderer } from '../ui/BrandLogoRenderer';
import { LinkItem } from '../../types';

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
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// --- Sortable Pill Component ---
interface SortablePillProps {
  link: LinkItem;
  onRemove: (id: string) => void;
  onOpen: (url: string) => void;
}

const SortablePill: React.FC<SortablePillProps> = ({ link, onRemove, onOpen }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative flex items-center select-none"
    >
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 10, transition: { duration: 0.18 } }}
        transition={{ duration: 0.2 }}
        whileHover={{
          y: -3,
          scale: 1.04,
          boxShadow: '0 0 15px rgba(255, 210, 31, 0.15)',
          borderColor: 'rgba(255, 210, 31, 0.4)',
        }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-2.5 px-3 py-2 bg-btn-sec-bg hover:bg-btn-sec-hover-bg border border-border-theme rounded-xl cursor-grab active:cursor-grabbing backdrop-blur transition-colors"
        {...attributes}
        {...listeners}
      >
        <BrandLogoRenderer title={link.title} url={link.url} className="w-5 h-5 flex-shrink-0" />
        
        <span 
          onClick={(e) => {
            e.stopPropagation();
            onOpen(link.url);
          }}
          className="text-xs font-semibold text-text-theme-primary hover:text-accent-theme transition-colors cursor-pointer max-w-[120px] sm:max-w-[180px] truncate"
        >
          {link.title}
        </span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(link.id);
          }}
          className="p-0.5 rounded text-text-theme-muted hover:text-text-theme-primary hover:bg-btn-sec-hover-bg transition-all cursor-pointer"
          title="Remove from favorites"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    </div>
  );
};

// --- Main Quick Access Component ---
export const QuickAccess: React.FC = () => {
  const { favorites, updateLink, reorderFavorites } = useDashboard();

  // Set up dnd-kit sensors with distance activation constraint to allow nested button click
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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = favorites.findIndex((f) => f.id === active.id);
      const newIndex = favorites.findIndex((f) => f.id === over.id);
      reorderFavorites(oldIndex, newIndex);
    }
  };

  const handleRemoveFavorite = (id: string) => {
    updateLink(id, { favorite: false });
  };

  const handleOpenLink = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="w-full glass-panel rounded-2xl p-5 select-none"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-x-6 justify-start">
        
        {/* Left Side Labels */}
        <div className="flex flex-col items-start gap-2.5 md:flex-row md:items-center md:gap-3 flex-shrink-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500/10 border border-[#FFD21F]/20 text-[#FFD21F] shadow-[#FFD21F]/5 shadow-inner flex-shrink-0">
            <Star className="w-5 h-5 fill-[#FFD21F]/10 text-[#FFD21F]" />
          </div>
          <div>
            <h2 className="text-base font-bold font-heading text-text-theme-primary flex items-center gap-1.5 m-0 leading-none">
              Quick Access
            </h2>
            <span className="text-xs text-text-theme-muted font-medium tracking-wide mt-1 block">
              Your favorite tools, one click away.
            </span>
          </div>
        </div>

        {/* Right Side favorites Container */}
        <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1 justify-start">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={favorites.map((f) => f.id)}
              strategy={horizontalListSortingStrategy}
            >
              <AnimatePresence initial={false}>
                {favorites.map((fav) => (
                  <SortablePill
                    key={fav.id}
                    link={fav}
                    onRemove={handleRemoveFavorite}
                    onOpen={handleOpenLink}
                  />
                ))}
              </AnimatePresence>
            </SortableContext>
          </DndContext>
        </div>
      </div>
    </motion.div>
  );
};
