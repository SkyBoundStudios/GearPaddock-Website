interface GearPaddockLogoProps {
  variant?: 'full' | 'mark';
  className?: string;
  blendOnLight?: boolean;
}

/**
 * Renders the official GearPaddock logo PNG cropped tightly to its visible
 * artwork bounds (4000x4000 source -> full: 3636x694, mark: 694x694) so it
 * aligns crisply with surrounding typography without whitespace padding.
 */
export function GearPaddockLogo({
  variant = 'full',
  className = 'h-8',
  blendOnLight = true,
}: GearPaddockLogoProps) {
  const isFull = variant === 'full';

  return (
    <div
      className={`relative overflow-hidden select-none shrink-0 ${
        isFull ? 'aspect-[3636/694]' : 'aspect-square'
      } ${className}`}
      role="img"
      aria-label="GearPaddock logo"
    >
      <img
        src="/assets/aistudio/colored-logo_5f6b383e.png"
        alt="GearPaddock"
        referrerPolicy="no-referrer"
        draggable={false}
        className={`absolute pointer-events-none ${
          blendOnLight ? 'mix-blend-multiply' : ''
        }`}
        style={
          isFull
            ? {
                width: '110.011%',
                maxWidth: 'none',
                height: 'auto',
                left: '-5.061%',
                top: '-238.329%',
              }
            : {
                width: '576.369%',
                maxWidth: 'none',
                height: 'auto',
                left: '-26.513%',
                top: '-238.329%',
              }
        }
      />
    </div>
  );
}
