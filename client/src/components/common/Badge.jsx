import { motion } from 'framer-motion';

const rarityStyles = {
  common: 'badge-common',
  rare: 'badge-rare',
  epic: 'badge-epic',
  legendary: 'badge-legendary',
};

export default function BadgeChip({ badge, size = 'md', showTooltip = true }) {
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : size === 'lg' ? 'text-sm px-4 py-1.5' : 'text-xs px-3 py-1';
  return (
    <motion.span whileHover={{ scale: 1.05 }} title={showTooltip ? badge.description : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full font-medium cursor-default ${sizeClass} ${rarityStyles[badge.rarity] || 'badge-common'}`}>
      <span>{badge.icon}</span>
      <span>{badge.name}</span>
    </motion.span>
  );
}
