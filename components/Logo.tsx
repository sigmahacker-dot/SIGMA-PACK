// Sigma Pack logo — the official SIGMAPACK wordmark supplied by the owner
// (black "SIGMA" + green "PACK"). Shown on a white chip so it stays crisp
// on both the light and night themes.

interface LogoProps {
  size?: number;
  showWordmark?: boolean;
}

export default function Logo({ size = 36 }: LogoProps) {
  return (
    <span className="inline-flex items-center select-none">
      <span className="inline-flex items-center rounded-xl bg-white px-2.5 py-1.5 shadow-md ring-1 ring-black/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.jpg"
          alt="Sigma Pack"
          style={{ height: Math.round(size * 0.58) }}
          className="w-auto"
        />
      </span>
    </span>
  );
}
