import type { ReactNode } from "react";

/** Decorative background with gradient glows, grid texture, and noise overlay. */
export function PageBackground({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Yellow glow — top-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-[48rem] w-[48rem] rounded-full opacity-[0.06] blur-[120px]"
        style={{
          background: "radial-gradient(circle, #ffc633 0%, transparent 70%)",
        }}
      />

      {/* Blue glow — bottom-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 -bottom-48 h-[48rem] w-[48rem] rounded-full opacity-[0.05] blur-[120px]"
        style={{
          background: "radial-gradient(circle, #3665f5 0%, transparent 70%)",
        }}
      />

      {/* Grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid bg-grid-fade opacity-50"
      />

      {/* Noise overlay for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* Content layer — sits above decorations */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
