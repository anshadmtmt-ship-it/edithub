import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Plus, Pencil, Trash2, GripVertical } from 'lucide-react';
import { useDashboard } from '../../contexts/DashboardContext';
import { IconRenderer } from '../ui/IconRenderer';
import { Group } from '../../types';
import { colorMap } from '../../utils/colors';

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
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableGroupItemProps {
  group: Group;
  isActive: boolean;
  count: number;
  onClick: (id: string) => void;
  onEdit: (group: Group) => void;
  onDelete: (id: string) => void;
}

const SortableGroupItem: React.FC<SortableGroupItemProps> = ({
  group,
  isActive,
  count,
  onClick,
  onEdit,
  onDelete,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: group.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.6 : 1,
  };

  const colors = colorMap[group.color] || colorMap.yellow;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative flex items-center select-none"
    >
      {/* drag grip handle (only visible on group hover) */}
      <div 
        {...attributes} 
        {...listeners} 
        className="absolute -left-2.5 opacity-0 group-hover:opacity-40 hover:opacity-100 p-1 text-neutral-500 hover:text-neutral-300 cursor-grab active:cursor-grabbing transition-opacity z-20"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </div>

      <motion.div
        role="button"
        tabIndex={0}
        onClick={() => onClick(group.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick(group.id);
          }
        }}
        whileHover={{ x: 4, scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
          isActive
            ? `bg-bg-secondary ${colors.border} border-glow-active text-text-theme-primary shadow-theme`
            : 'bg-transparent border-transparent text-text-theme-secondary hover:text-text-theme-primary hover:bg-btn-sec-hover-bg'
        }`}
        style={{
          boxShadow: isActive ? `0 0 20px rgba(255, 210, 31, 0.03)` : undefined
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Group Icon Container */}
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
            isActive ? colors.iconBg : 'bg-btn-sec-bg text-text-theme-secondary group-hover:text-text-theme-primary'
          }`}>
            <IconRenderer name={group.icon} className="w-4 h-4" />
          </div>
          
          <span className="text-sm font-semibold truncate font-heading">{group.name}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Edit/Delete buttons (visible on hover if not active or for easy curation) */}
          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(group);
              }}
              className="p-1 rounded text-text-theme-muted hover:text-text-theme-primary hover:bg-btn-sec-hover-bg transition-colors cursor-pointer"
              title="Edit group"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(group.id);
              }}
              className="p-1 rounded text-text-theme-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
              title="Delete group"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Group Count Badge */}
          <span className={`text-xs px-2 py-0.5 rounded-full font-bold border transition-colors ${
            isActive 
              ? colors.badge 
              : 'bg-bg-app text-text-theme-muted border-border-theme group-hover:text-text-theme-secondary'
          }`}>
            {count}
          </span>

          <ChevronRight className={`w-4 h-4 transition-transform ${
            isActive ? `${colors.text} translate-x-0.5` : 'text-text-theme-muted group-hover:text-text-theme-secondary'
          }`} />
        </div>
      </motion.div>
    </div>
  );
};

export const Sidebar: React.FC = () => {
  const {
    groups,
    links,
    activeGroupId,
    setActiveGroupId,
    openAddGroup,
    openEditGroup,
    deleteGroup,
    reorderGroups,
  } = useDashboard();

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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = groups.findIndex((g) => g.id === active.id);
      const newIndex = groups.findIndex((g) => g.id === over.id);
      reorderGroups(oldIndex, newIndex);
    }
  };

  // Calculate link count for each group
  const getGroupCount = (groupId: string) => {
    return links.filter((l) => l.groupId === groupId).length;
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Category header */}
      <div className="hidden lg:block px-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Categories</h3>
      </div>

      {/* Sortable Groups List */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={groups.map((g) => g.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-1.5 max-h-[60vh] overflow-y-auto pr-1">
            {groups.map((group) => (
              <SortableGroupItem
                key={group.id}
                group={group}
                isActive={group.id === activeGroupId}
                count={getGroupCount(group.id)}
                onClick={setActiveGroupId}
                onEdit={openEditGroup}
                onDelete={deleteGroup}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Add New Group Button */}
      <motion.button
        whileHover={{
          scale: 1.02,
          borderColor: 'rgba(255, 210, 31, 0.4)',
          boxShadow: '0 0 15px rgba(255, 210, 31, 0.05)',
        }}
        whileTap={{ scale: 0.98 }}
        onClick={openAddGroup}
        className="w-full flex items-center justify-center gap-2 p-3.5 border border-dashed border-border-theme hover:border-border-theme-hover rounded-xl bg-transparent hover:bg-[#FFD21F]/10 text-text-theme-secondary hover:text-accent-theme text-xs font-bold transition-all cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[2.5px]" />
        <span>Add New Group</span>
      </motion.button>
    </div>
  );
};
