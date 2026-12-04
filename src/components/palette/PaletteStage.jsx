import { CARD_STAGGER_OFFSETS } from '../../constants/theme';
import { ColorCard } from './ColorCard';

export function PaletteStage({ palette, onToggleLock, onCopy, copiedKey }) {
  return (
    <section aria-label="Color Palette Stage" className="relative z-10 w-full">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-5 lg:pt-6 lg:pb-12 xl:gap-6">
        {palette.map((color, index) => (
          <ColorCard
            key={color.id}
            color={color}
            index={index}
            offsetClass={CARD_STAGGER_OFFSETS[index % CARD_STAGGER_OFFSETS.length]}
            onToggleLock={onToggleLock}
            onCopy={onCopy}
            copiedKey={copiedKey}
          />
        ))}
      </div>
    </section>
  );
}
