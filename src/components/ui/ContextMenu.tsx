import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import {
  useFloating,
  offset,
  flip,
  shift,
  size,
  autoUpdate,
} from '@floating-ui/react';

export interface ContextMenuItem {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  destructive?: boolean;
  submenu?: {
    label: string;
    onClick: () => void;
  }[];
}

interface ContextMenuProps {
  x: number;
  y: number;
  isOpen: boolean;
  onClose: () => void;
  items: ContextMenuItem[];
}

const Submenu: React.FC<{
  items: { label: string; onClick: () => void }[];
  onClose: () => void;
  referenceElement: HTMLElement;
}> = ({ items, onClose, referenceElement }) => {
  const { x, y, strategy, refs, update } = useFloating({
    placement: 'right-start',
    middleware: [
      offset({ mainAxis: 5, crossAxis: -5 }),
      flip({ fallbackPlacements: ['left-start', 'right-end', 'left-end'] }),
      shift({ padding: 10 }),
      size({
        apply({ availableHeight, elements }) {
          Object.assign(elements.floating.style, {
            maxHeight: `${Math.min(availableHeight - 10, 300)}px`,
          });
        },
      }),
    ],
    whileElementsMounted: autoUpdate,
  });

  useEffect(() => {
    if (referenceElement) {
      refs.setReference(referenceElement);
    }
  }, [referenceElement, refs]);

  // Callback ref to force position calculation when the element mounts
  const setFloatingRef = useCallback((node: HTMLDivElement | null) => {
    refs.setFloating(node);
    if (node) {
      update();
    }
  }, [refs, update]);

  return createPortal(
    <motion.div
      ref={setFloatingRef}
      style={{
        position: strategy,
        left: x ?? 0,
        top: y ?? 0,
        zIndex: 10000,
      }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="min-w-44 py-1 rounded-xl bg-bg-secondary/95 backdrop-blur-xl border border-border-theme shadow-2xl flex flex-col overflow-y-auto scrollbar-thin scrollbar-thumb-border-theme scrollbar-track-transparent edithub-menu-portal text-text-theme-primary"
    >
      {items.map((sub, sidx) => (
        <button
          key={sidx}
          onClick={(e) => {
            e.stopPropagation();
            sub.onClick();
            onClose();
          }}
          className="w-full px-3.5 py-2 flex items-center text-left text-text-theme-secondary hover:text-text-theme-primary hover:bg-btn-sec-hover-bg transition-colors cursor-pointer text-xs"
        >
          <span className="truncate">{sub.label}</span>
        </button>
      ))}
    </motion.div>,
    document.body
  );
};

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  isOpen,
  onClose,
  items,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [submenuReference, setSubmenuReference] = useState<HTMLElement | null>(null);

  const { x: fx, y: fy, strategy, refs, update } = useFloating({
    placement: 'bottom-start',
    open: isOpen,
    onOpenChange: (open) => {
      if (!open) onClose();
    },
    middleware: [
      offset(5),
      flip({ fallbackPlacements: ['top-start', 'bottom-end', 'top-end'] }),
      shift({ padding: 10 }),
      size({
        apply({ availableHeight, elements }) {
          Object.assign(elements.floating.style, {
            maxHeight: `${Math.min(availableHeight - 10, 400)}px`,
          });
        },
      }),
    ],
    whileElementsMounted: autoUpdate,
  });

  // Update virtual element reference position
  useEffect(() => {
    if (isOpen) {
      refs.setReference({
        getBoundingClientRect() {
          return {
            width: 0,
            height: 0,
            x: x,
            y: y,
            top: y,
            left: x,
            right: x,
            bottom: y,
          };
        },
      });
      update();
    }
  }, [isOpen, x, y, refs, update]);

  // Callback ref to force position calculation when the element mounts
  const setFloatingRef = useCallback((node: HTMLDivElement | null) => {
    (menuRef as any).current = node;
    refs.setFloating(node);
    if (node) {
      update();
    }
  }, [refs, update]);

  // Close when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        menuRef.current && 
        !menuRef.current.contains(target) && 
        !target.closest('.edithub-menu-portal')
      ) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen, onClose]);

  // Reset active submenu when menu closes
  useEffect(() => {
    if (!isOpen) {
      setActiveSubmenu(null);
      setSubmenuReference(null);
    }
  }, [isOpen]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={setFloatingRef}
          style={{
            position: strategy,
            left: fx ?? 0,
            top: fy ?? 0,
            zIndex: 9999,
          }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.1 } }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="fixed min-w-48 py-1 rounded-xl bg-bg-secondary/95 backdrop-blur-xl border border-border-theme shadow-2xl flex flex-col text-xs font-medium edithub-menu-portal text-text-theme-primary"
        >
          {items.map((item, index) => {
            const hasSubmenu = item.submenu && item.submenu.length > 0;
            const isSubmenuOpen = activeSubmenu === item.label;

            return (
              <div
                key={index}
                className="relative"
                onMouseEnter={(e) => {
                  if (hasSubmenu) {
                    setActiveSubmenu(item.label);
                    setSubmenuReference(e.currentTarget as HTMLElement);
                  } else {
                    setActiveSubmenu(null);
                    setSubmenuReference(null);
                  }
                }}
              >
                <button
                  onClick={() => {
                    if (!hasSubmenu) {
                      item.onClick();
                      onClose();
                    }
                  }}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left transition-colors hover:bg-btn-sec-hover-bg active:bg-btn-sec-hover-bg/80 ${
                    item.destructive
                      ? 'text-red-500 hover:bg-red-500/10'
                      : 'text-text-theme-secondary hover:text-text-theme-primary'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {hasSubmenu && <ChevronRight className="w-3.5 h-3.5 opacity-65" />}
                </button>

                {/* Submenu Portal */}
                <AnimatePresence>
                  {hasSubmenu && isSubmenuOpen && submenuReference && (
                    <Submenu
                      items={item.submenu || []}
                      onClose={onClose}
                      referenceElement={submenuReference}
                    />
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
