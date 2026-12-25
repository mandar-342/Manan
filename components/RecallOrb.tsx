// A soft iridescent bubble: an idea held in memory.
export function RecallOrb() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(80%_90%_at_70%_50%,#f3dbe8_0%,#e3bfd5_45%,#cf9fbd_100%)] px-6 py-28 md:px-12 md:py-36">
      <div className="grid items-center gap-16 md:grid-cols-2">
        <div className="relative z-10">
          <p className="label text-ink/55">05 — Saaras · Sarvam Prism</p>
          <h2 className="display mt-6 text-[clamp(3rem,6.5vw,5.6rem)]">
            <span className="text-ink/40">Where reading</span>
            <br />
            meets
            <br />
            remembering.
          </h2>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ink/70">
            Manan asks you about an idea just before you would forget it. You answer out loud. Prism grades the answer, and each good answer pushes the next question further away.
          </p>
        </div>
        <div className="relative mx-auto aspect-square w-[min(520px,82vw)]" aria-hidden>
          <div className="orb-ring absolute inset-0 rounded-full" />
          <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.85)_0%,rgba(255,240,245,0.55)_40%,rgba(255,255,255,0.15)_70%)] backdrop-blur-sm" />
          <div className="orb-core absolute inset-[30%] rounded-full bg-[radial-gradient(circle,#f7c6a3_0%,#f2b89c_45%,rgba(240,180,160,0)_72%)]" />
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              className="orb-dot absolute h-1 w-1 rounded-full bg-[#b8743a]"
              style={{ left: `${44 + ((i * 37) % 13)}%`, top: `${42 + ((i * 53) % 15)}%`, animationDelay: `${(i % 6) * 0.7}s` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
