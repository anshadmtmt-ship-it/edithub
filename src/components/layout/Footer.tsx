import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.6, duration: 0.8 }}
      className="w-full py-8 mt-12 border-t border-border-theme flex items-center justify-center select-none text-[11px] font-semibold text-text-theme-muted tracking-wider"
    >
      <div className="flex items-center gap-1.5">
        <span>Made with</span>
        <Heart className="w-3.5 h-3.5 fill-[#FFD21F] text-[#FFD21F] animate-pulse" />
        <span>by Anshad</span>
        <span className="mx-1">•</span>
        <span>EditHub © 2025</span>
      </div>
    </motion.footer>
  );
};
