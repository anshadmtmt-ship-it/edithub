import React from 'react';
import * as Icons from 'lucide-react';

interface IconRendererProps {
  name: string;
  className?: string;
  size?: number;
}

export const AVAILABLE_ICONS = [
  'Layers',
  'Image',
  'Film',
  'Sparkles',
  'Type',
  'Box',
  'Code',
  'Flame',
  'Heart',
  'Smile',
  'Music',
  'Link',
  'Compass',
  'Folder',
  'Laptop',
  'PenTool',
  'Wand2',
  'Video',
  'Camera',
  'Globe',
] as const;

export const IconRenderer: React.FC<IconRendererProps> = ({ name, className = '', size }) => {
  // Dynamically resolve icon from lucide-react
  const IconComponent = (Icons as any)[name];

  if (!IconComponent) {
    // Return a default icon if not found
    return <Icons.HelpCircle className={className} size={size} />;
  }

  return <IconComponent className={className} size={size} />;
};
