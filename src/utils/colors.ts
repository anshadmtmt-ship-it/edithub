export type GroupColor = 'yellow' | 'purple' | 'pink' | 'green' | 'blue' | 'orange';

export interface ColorClasses {
  text: string;
  bg: string;
  border: string;
  glow: string;
  badge: string;
  hoverBg: string;
  iconBg: string;
}

export const colorMap: Record<GroupColor, ColorClasses> = {
  yellow: {
    text: 'text-[#FFD21F]',
    bg: 'bg-[#FFD21F]/5',
    border: 'border-[#FFD21F]/20',
    glow: 'shadow-[#FFD21F]/10',
    badge: 'bg-[#FFD21F]/10 text-[#FFD21F] border-[#FFD21F]/20',
    hoverBg: 'hover:bg-[#FFD21F]/10',
    iconBg: 'bg-[#FFD21F]/10 text-[#FFD21F]',
  },
  purple: {
    text: 'text-purple-400',
    bg: 'bg-purple-500/5',
    border: 'border-purple-500/20',
    glow: 'shadow-purple-500/10',
    badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    hoverBg: 'hover:bg-purple-500/10',
    iconBg: 'bg-purple-500/10 text-purple-400',
  },
  pink: {
    text: 'text-pink-400',
    bg: 'bg-pink-500/5',
    border: 'border-pink-500/20',
    glow: 'shadow-pink-500/10',
    badge: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    hoverBg: 'hover:bg-pink-500/10',
    iconBg: 'bg-pink-500/10 text-pink-400',
  },
  green: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/5',
    border: 'border-emerald-500/20',
    glow: 'shadow-emerald-500/10',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    hoverBg: 'hover:bg-emerald-500/10',
    iconBg: 'bg-emerald-500/10 text-emerald-400',
  },
  blue: {
    text: 'text-blue-400',
    bg: 'bg-blue-500/5',
    border: 'border-blue-500/20',
    glow: 'shadow-blue-500/10',
    badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    hoverBg: 'hover:bg-blue-500/10',
    iconBg: 'bg-blue-500/10 text-blue-400',
  },
  orange: {
    text: 'text-amber-500',
    bg: 'bg-amber-500/5',
    border: 'border-amber-500/20',
    glow: 'shadow-amber-500/10',
    badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    hoverBg: 'hover:bg-amber-500/10',
    iconBg: 'bg-amber-500/10 text-amber-500',
  },
};
