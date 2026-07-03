import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Plus, Sparkles, Command } from 'lucide-react';
import { useDashboard } from '../../contexts/DashboardContext';

export const Header: React.FC = () => {
  const { theme, toggleTheme, openAddLink, openCommandPalette } = useDashboard();

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 py-8 px-2"
    >
      {/* Brand Logo & Title */}
      <div className="flex flex-col gap-1.5 select-none">
        <motion.div 
          className="flex items-center gap-1.5"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-center font-heading m-0">
            <span className="text-text-theme-primary">Edit</span>
            <span className="text-[#FFD21F] relative">
              Hub
              {/* Gold sparkle */}
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 15, 0],
                  filter: ['drop-shadow(0 0 1px #FFD21F)', 'drop-shadow(0 0 8px #FFD21F)', 'drop-shadow(0 0 1px #FFD21F)']
                }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="absolute -top-1.5 -right-5 text-[#FFD21F]"
              >
                <Sparkles className="w-4 h-4 fill-[#FFD21F]" />
              </motion.div>
            </span>
          </h1>
        </motion.div>
        
        <motion.p 
          className="text-sm text-text-theme-secondary font-medium tracking-wide m-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Your personal collection of free editing tools.
        </motion.p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        {/* Command Palette Button hint */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={openCommandPalette}
          className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-btn-sec-bg hover:bg-btn-sec-hover-bg border border-border-theme hover:border-border-theme-hover text-text-theme-secondary text-xs font-semibold select-none cursor-pointer transition-colors backdrop-blur"
          title="Open Search Panel (Ctrl+K)"
        >
          <Command className="w-3.5 h-3.5" />
          <span>Search</span>
          <kbd className="text-[10px] font-mono opacity-60 bg-bg-app px-1.5 py-0.5 rounded border border-border-theme text-text-theme-muted">⌘K</kbd>
        </motion.button>

        {/* Theme Toggle */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={toggleTheme}
          className="p-3 rounded-full bg-btn-sec-bg hover:bg-btn-sec-hover-bg border border-border-theme hover:border-border-theme-hover text-text-theme-secondary hover:text-text-theme-primary flex items-center justify-center cursor-pointer transition-all backdrop-blur"
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          <motion.div
            initial={false}
            animate={{ rotate: theme === 'dark' ? 0 : 180 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5 text-amber-500 fill-amber-500/20" />
            )}
          </motion.div>
        </motion.button>

        {/* Add Link Button */}
        <motion.button
          whileHover={{ 
            scale: 1.03,
            boxShadow: '0 0 20px rgba(255, 210, 31, 0.3)',
          }}
          whileTap={{ scale: 0.97 }}
          onClick={openAddLink}
          className="flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#FFD21F] hover:bg-[#FFD21F]/90 text-black font-bold text-sm select-none cursor-pointer transition-all border-none"
        >
          <Plus className="w-4 h-4 stroke-[3px]" />
          <span>Add Link</span>
        </motion.button>
      </div>
    </motion.header>
  );
};
