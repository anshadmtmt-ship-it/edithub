import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Plus, Pencil, Trash2, GripVertical, MoreVertical, AlertTriangle } from 'lucide-react';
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

// ─── Delete Confirmation Dialog ──────────────────────────────────────────────

interface DeleteConfirmDialogProps {
  isOpen: boolean;
  groupName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  isOpen,
  groupName,
  onConfirm,
  onCancel,
}) => {
  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  // Lock body scroll while open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md"
            onClick={onCancel}
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { type: 'spring', damping: 26, stiffness: 380 } }}
            exit={{ opacity: 0, scale: 0.94, y: 8, transition: { duration: 0.14 } }}
            className="relative w-full max-w-sm glass-modal rounded-2xl overflow-hidden shadow-2xl border border-border-theme z-10"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-desc"
          >
            {/* Warning header stripe */}
            <div className="h-1 w-full bg-gradient-to-r from-red-600 via-red-500 to-red-400" />

            <div className="px-6 py-6 space-y-4">
              {/* Icon + title */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3
                    id="delete-dialog-title"
                    className="text-base font-semibold font-heading text-text-theme-primary"
                  >
                    Delete Category?
                  </h3>
                  <p
                    id="delete-dialog-desc"
                    className="mt-1 text-sm text-text-theme-secondary leading-relaxed"
                  >
                    <span className="font-semibold text-text-theme-primary">"{groupName}"</span> and all
                    its links will be permanently removed. This cannot be undone.
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={onCancel}
                  className="px-4 py-2.5 rounded-xl border border-border-theme hover:bg-btn-sec-hover-bg text-text-theme-secondary text-sm font-medium transition-all active:scale-95 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={onConfirm}
                  className="px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-semibold text-sm transition-all active:scale-95 shadow-lg shadow-red-500/20 cursor-pointer flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// ─── Mobile Three-Dot Overflow Menu ──────────────────────────────────────────

interface OverflowMenuProps {
  groupId: string;
  group: Group;
  onEdit: (group: Group) => void;
  onDelete: (id: string) => void;
}

const OverflowMenu: React.FC<OverflowMenuProps> = ({ group, onEdit, onDelete }) => {
  const [open, setOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [open]);

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(false);
    onEdit(group);
  };

  const handleDeleteRequest = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(false);
    setConfirmDeleteOpen(true);
  };

  const handleDeleteConfirm = () => {
    setConfirmDeleteOpen(false);
    onDelete(group.id);
  };

  return (
    <>
      {/* Trigger button — always rendered, tapping opens the menu */}
      <button
        ref={triggerRef}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label="More options"
        aria-expanded={open}
        aria-haspopup="menu"
        className={`
          relative flex items-center justify-center rounded-lg transition-all cursor-pointer
          text-text-theme-muted hover:text-text-theme-primary
          hover:bg-btn-sec-hover-bg active:scale-90
          /* Always visible on mobile, hidden on large screens */
          min-w-[36px] min-h-[36px] w-9 h-9
          lg:w-7 lg:h-7 lg:min-w-0 lg:min-h-0
          ${open ? 'text-text-theme-primary bg-btn-sec-hover-bg' : ''}
        `}
      >
        <MoreVertical className="w-4 h-4 flex-shrink-0" />
      </button>

      {/* Floating popup menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            role="menu"
            initial={{ opacity: 0, scale: 0.88, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="
              absolute right-0 top-full mt-1.5 z-50
              w-40 glass-modal rounded-xl border border-border-theme
              shadow-2xl overflow-hidden origin-top-right
            "
            style={{ boxShadow: '0 16px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04) inset' }}
          >
            {/* Edit option */}
            <button
              role="menuitem"
              onClick={handleEdit}
              className="
                w-full flex items-center gap-3 px-4 py-3
                text-sm font-medium text-text-theme-secondary
                hover:text-text-theme-primary hover:bg-btn-sec-hover-bg
                transition-colors cursor-pointer
                border-b border-border-theme/50
              "
            >
              <Pencil className="w-3.5 h-3.5 flex-shrink-0" />
              Edit
            </button>

            {/* Delete option — red, destructive */}
            <button
              role="menuitem"
              onClick={handleDeleteRequest}
              className="
                w-full flex items-center gap-3 px-4 py-3
                text-sm font-medium text-red-400
                hover:text-red-300 hover:bg-red-500/10
                transition-colors cursor-pointer
              "
            >
              <Trash2 className="w-3.5 h-3.5 flex-shrink-0" />
              Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirmation dialog */}
      <DeleteConfirmDialog
        isOpen={confirmDeleteOpen}
        groupName={group.name}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
};

// ─── Desktop hover-reveal Edit / Delete buttons ───────────────────────────────

interface DesktopActionsProps {
  group: Group;
  onEdit: (group: Group) => void;
  onDelete: (id: string) => void;
}

const DesktopActions: React.FC<DesktopActionsProps> = ({ group, onEdit, onDelete }) => {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  return (
    <>
      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(group); }}
          className="p-1 rounded text-text-theme-muted hover:text-text-theme-primary hover:bg-btn-sec-hover-bg transition-colors cursor-pointer"
          title="Edit group"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); setConfirmDeleteOpen(true); }}
          className="p-1 rounded text-text-theme-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
          title="Delete group"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <DeleteConfirmDialog
        isOpen={confirmDeleteOpen}
        groupName={group.name}
        onConfirm={() => { setConfirmDeleteOpen(false); onDelete(group.id); }}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
};

// ─── Sortable Group Item ──────────────────────────────────────────────────────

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

  // Detect touch/mobile via pointer coarse media — used to conditionally render overflow menu vs desktop icons
  // We use CSS classes (lg:hidden / hidden lg:flex) to control which action UI renders per breakpoint.

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative flex items-center select-none"
    >
      {/* Drag grip handle (only visible on group hover on desktop) */}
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
        {/* Left: icon + name */}
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all flex-shrink-0 ${
            isActive ? colors.iconBg : 'bg-btn-sec-bg text-text-theme-secondary group-hover:text-text-theme-primary'
          }`}>
            <IconRenderer name={group.icon} className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold truncate font-heading">{group.name}</span>
        </div>

        {/* Right: actions + count + chevron */}
        <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">

          {/*
            Mobile overflow menu (⋮) — always visible, hidden on desktop (lg+).
            Using a wrapper with `relative` so the popup positions correctly.
          */}
          <div className="relative lg:hidden" onClick={(e) => e.stopPropagation()}>
            <OverflowMenu
              groupId={group.id}
              group={group}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>

          {/*
            Desktop hover-reveal icon buttons — hidden on mobile, shown on desktop (lg+).
          */}
          <div className="hidden lg:flex items-center">
            <DesktopActions group={group} onEdit={onEdit} onDelete={onDelete} />
          </div>

          {/* Count badge */}
          <span className={`text-xs px-2 py-0.5 rounded-full font-bold border transition-colors flex-shrink-0 ${
            isActive
              ? colors.badge
              : 'bg-bg-app text-text-theme-muted border-border-theme group-hover:text-text-theme-secondary'
          }`}>
            {count}
          </span>

          <ChevronRight className={`w-4 h-4 transition-transform flex-shrink-0 ${
            isActive ? `${colors.text} translate-x-0.5` : 'text-text-theme-muted group-hover:text-text-theme-secondary'
          }`} />
        </div>
      </motion.div>
    </div>
  );
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────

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
  const getGroupCount = useCallback(
    (groupId: string) => links.filter((l) => l.groupId === groupId).length,
    [links]
  );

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
