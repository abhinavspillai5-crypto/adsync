// Ambient light: slow radial glows + floating particles behind the onboarding card.
// Rendered once by App so it keeps moving across step changes. Purely decorative and
// only shown when motion is allowed (see motion.css).

const rand = (i, n) => {
  const x = Math.sin(i * 99.13 + n * 7.77) * 43758.5453
  return x - Math.floor(x)
}

const DOTS = Array.from({ length: 22 }, (_, i) => ({
  left: rand(i, 1) * 100,
  top: rand(i, 2) * 100,
  size: 2 + Math.round(rand(i, 3) * 3),
  drift: 16 + rand(i, 4) * 16,
  twinkle: 2.4 + rand(i, 5) * 3.2,
  delay: -rand(i, 6) * 30,
  tone: ['violet', 'pink', 'blue', 'white'][i % 4],
}))

export default function Ambient() {
  return (
    <div className="ambient" aria-hidden="true">
      <span className="ambient__glow ambient__glow--a" />
      <span className="ambient__glow ambient__glow--b" />
      <span className="ambient__glow ambient__glow--c" />
      {DOTS.map((d, i) => (
        <span
          key={i}
          className={`ambient__dot ambient__dot--${d.tone}`}
          style={{
            left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size,
            animationDuration: `${d.drift}s, ${d.twinkle}s`,
            animationDelay: `${d.delay}s, ${d.delay / 3}s`,
          }}
        />
      ))}
    </div>
  )
}
