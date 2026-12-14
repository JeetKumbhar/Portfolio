/**
 * Shared portrait presentation with scroll-driven cinematic lighting layers.
 * Driven by CSS custom properties (`--golden`, `--sweep-x`) on the stage root
 * so GSAP updates lighting at 60 fps without triggering React re-renders.
 */
export function PortraitVisual({
  portrait,
  stageRef,
  className = '',
  eager = false,
  onImageLoad,
  style,
}) {
  return (
    <div
      ref={stageRef}
      style={{ '--portrait-mask': `url('${portrait.src}')`, ...style }}
      className={`portrait-stage size-full ${className}`}
    >
      {/* Decorative warm radial backdrop behind upper hair/shoulders */}
      <div aria-hidden="true" className="portrait-ambient" />

      {/* Masked cutout wrapper feathers both the torso bottom and its rim drop-shadow smoothly */}
      <div className="portrait-cutout-wrap">
        <img
          src={portrait.src}
          alt={portrait.alt}
          width={portrait.width}
          height={portrait.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={onImageLoad}
          className="portrait-img"
        />

        {/* Alpha-masked silhouette rim highlight and diagonal sweep */}
        <div aria-hidden="true" className="portrait-rim-mask">
          <div className="portrait-light-sweep" />
        </div>
      </div>
    </div>
  )
}
