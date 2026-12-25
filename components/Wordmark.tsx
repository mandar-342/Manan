// The word "manan" cut out of a page of Marathi text that slowly slides past.
const PASSAGE =
  "आमच्या गावात एक छोटंसं वाचनालय आहे. तिथे लाकडी कपाटं आणि जुनी पुस्तकं आहेत. संध्याकाळी शाळा सुटली की मुलं तिथे धावत येतात. ग्रंथपाल काका प्रत्येकाला एक नवीन गोष्ट सुचवतात. रोज दहा पानं वाचणारा माणूस कधीच एकटा पडत नाही. ";

const ROWS = 10;

export function Wordmark() {
  const line = PASSAGE.repeat(6);
  return (
    <svg viewBox="0 0 1000 180" className="block h-auto w-full" role="img" aria-label="manan">
      <defs>
        <clipPath id="wm-clip">
          <text x="500" y="172" textAnchor="middle" fontFamily="var(--font-ui)" fontWeight={800} fontSize={318} letterSpacing="-0.04em">
            manan
          </text>
        </clipPath>
        <linearGradient id="wm-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a2c3a" />
          <stop offset="1" stopColor="#5e1520" />
        </linearGradient>
        <radialGradient id="wm-glow" cx="0" cy="0.5" r="0.35">
          <stop offset="0" stopColor="#e0892b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e0892b" stopOpacity="0" />
          <animate attributeName="cx" values="0;1;0" dur="14s" repeatCount="indefinite" />
        </radialGradient>
      </defs>
      <g clipPath="url(#wm-clip)">
        <rect width="1000" height="180" fill="url(#wm-fill)" />
        <rect width="1000" height="180" fill="url(#wm-glow)" />
        {Array.from({ length: ROWS }, (_, i) => (
          <text
            key={i}
            className={`wm-row ${i % 2 ? "wm-rev" : ""}`}
            x={i % 2 ? -400 : 0}
            y={14 + i * 18}
            fontFamily="var(--font-devanagari)"
            fontSize={13}
            fill="#f4ecdd"
            fillOpacity={0.45}
          >
            {line}
          </text>
        ))}
      </g>
    </svg>
  );
}
