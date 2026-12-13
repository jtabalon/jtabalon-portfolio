export function PortraitImage() {
  return (
    <img
      src="/portraits/joseph-tabalon-640.webp"
      srcSet="/portraits/joseph-tabalon-320.webp 320w, /portraits/joseph-tabalon-640.webp 640w, /portraits/joseph-tabalon-960.webp 960w"
      sizes="(min-width: 1467px) 594px, (min-width: 768px) 40.5vw, 90vw"
      alt="Portrait of Joseph Tabalon"
      width={1024}
      height={1024}
      className="hero-portrait"
    />
  );
}
