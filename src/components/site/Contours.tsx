/** Decorative lines sit behind the content and never affect its height. */
export function Contours() {
  return (
    <svg className="hero-contours" aria-hidden="true" viewBox="0 0 1440 720" preserveAspectRatio="none">
      {Array.from({ length: 34 }, (_, i) => (
        <path key={i} d={`M280 ${760 + i * 4} Q590 ${730 - i * 9} 860 ${560 + i * 4} T1490 ${90 + i * 16}`} />
      ))}
    </svg>
  );
}
