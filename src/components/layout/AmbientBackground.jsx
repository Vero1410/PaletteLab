export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#081F2C]"
    >
      {/* Deep navy to dark teal editorial gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 15% 10%, rgba(17, 82, 105, 0.72) 0%, rgba(8, 31, 44, 0.94) 55%, #061822 100%)',
        }}
      />

      {/* Large blurred ambient cyan/teal light effect (top-left / center-left) */}
      <div
        className="ambient-orb-slow absolute -top-36 -left-28 h-[34rem] w-[34rem] rounded-full opacity-45 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(42, 135, 150, 0.85) 0%, rgba(17, 82, 105, 0.35) 55%, transparent 78%)',
        }}
      />

      {/* Large blurred ambient neon orange atmospheric light effect (top-right / mid-right) */}
      <div
        className="ambient-orb-reverse absolute top-16 -right-32 h-[32rem] w-[32rem] rounded-full opacity-35 blur-[140px]"
        style={{
          background:
            'radial-gradient(circle, rgba(247, 113, 39, 0.8) 0%, rgba(247, 113, 39, 0.22) 50%, transparent 75%)',
        }}
      />

      {/* Secondary deep teal atmospheric glow behind the lower card stage */}
      <div
        className="ambient-orb-slow absolute bottom-[-10rem] left-1/3 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full opacity-35 blur-[145px]"
        style={{
          background:
            'radial-gradient(circle, rgba(42, 135, 150, 0.65) 0%, rgba(17, 82, 105, 0.25) 55%, transparent 80%)',
        }}
      />

      {/* Warm ember undertone glow bottom-right */}
      <div
        className="ambient-orb-reverse absolute -bottom-32 right-[12%] h-[22rem] w-[22rem] rounded-full opacity-20 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(247, 113, 39, 0.7) 0%, transparent 72%)',
        }}
      />

      {/* Subtle architectural grid veil */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(248, 240, 219, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(248, 240, 219, 0.25) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 100%)',
        }}
      />
    </div>
  );
}
