export type SceneEvidence =
  | "bus"
  | "helmet"
  | "umbrella"
  | "light"
  | "dog"
  | "market"
  | "cars"
  | "clock"
  | "spatial";

const regions: Record<
  SceneEvidence,
  { x: number; y: number; w: number; h: number }
> = {
  bus: { x: 345, y: 225, w: 330, h: 190 },
  helmet: { x: 282, y: 294, w: 64, h: 105 },
  umbrella: { x: 90, y: 275, w: 160, h: 180 },
  light: { x: 746, y: 112, w: 75, h: 180 },
  dog: { x: 715, y: 403, w: 115, h: 72 },
  market: { x: 84, y: 155, w: 210, h: 72 },
  cars: { x: 660, y: 296, w: 270, h: 100 },
  clock: { x: 554, y: 68, w: 100, h: 100 },
  spatial: { x: 90, y: 220, w: 590, h: 250 },
};

export function UrbanScene({
  highlight,
  className = "",
}: {
  highlight?: SceneEvidence;
  className?: string;
}) {
  const region = highlight ? regions[highlight] : null;
  return (
    <svg
      viewBox="0 0 960 540"
      className={className}
      role="img"
      aria-label="Synthetic city intersection with a red bus, yellow-helmeted cyclist, blue umbrella, brown dog, red traffic light, MARKET storefront, two parked cars, and a clock showing three o'clock"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#b9d9e9" />
          <stop offset="1" stopColor="#edf3ee" />
        </linearGradient>
        <linearGradient id="road" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#596467" />
          <stop offset="1" stopColor="#384345" />
        </linearGradient>
        <pattern
          id="windows"
          width="42"
          height="42"
          patternUnits="userSpaceOnUse"
        >
          <rect x="8" y="8" width="20" height="23" rx="2" fill="#b9d0d8" />
          <path d="M18 8v23M8 19h20" stroke="#f7e7bb" strokeWidth="2" />
        </pattern>
        <filter id="scene-shadow">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodOpacity=".22" />
        </filter>
      </defs>

      <rect width="960" height="540" fill="url(#sky)" />
      <circle cx="826" cy="74" r="39" fill="#fff3bd" opacity=".8" />
      <path d="M0 105h960v195H0z" fill="#d9e1da" />
      <path d="M0 80h175v220H0z" fill="#847d78" />
      <path d="M18 101h139v175H18z" fill="url(#windows)" />
      <path d="M176 122h164v178H176z" fill="#c59a79" />
      <path d="M192 138h132v120H192z" fill="url(#windows)" />
      <path d="M340 94h210v206H340z" fill="#7d918d" />
      <path d="M359 112h172v165H359z" fill="url(#windows)" />
      <path d="M550 42h142v258H550z" fill="#a48169" />
      <path d="M570 166h102v111H570z" fill="url(#windows)" />
      <path d="M692 112h268v188H692z" fill="#687f87" />
      <path d="M711 128h225v150H711z" fill="url(#windows)" />

      <g filter="url(#scene-shadow)">
        <circle
          cx="620"
          cy="110"
          r="39"
          fill="#f2f0df"
          stroke="#384845"
          strokeWidth="7"
        />
        <path
          d="M620 110V84M620 110h24"
          stroke="#384845"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="620" cy="110" r="4" fill="#384845" />
      </g>
      <g filter="url(#scene-shadow)">
        <rect
          x="89"
          y="163"
          width="198"
          height="57"
          rx="5"
          fill="#f3e7c3"
          stroke="#254c43"
          strokeWidth="6"
        />
        <text
          x="188"
          y="202"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="30"
          fontWeight="900"
          letterSpacing="5"
          fill="#254c43"
        >
          MARKET
        </text>
      </g>
      <path d="M84 220h210l-14 69H98z" fill="#eb7b4d" />
      <path
        d="M105 220v69M150 220v69M195 220v69M240 220v69"
        stroke="#fff1dd"
        strokeWidth="15"
      />

      <g fill="#4a7957">
        <circle cx="48" cy="243" r="41" />
        <circle cx="331" cy="250" r="36" />
        <circle cx="899" cy="240" r="45" />
      </g>
      <g fill="#6a4e39">
        <rect x="43" y="242" width="10" height="66" />
        <rect x="326" y="245" width="10" height="63" />
        <rect x="894" y="238" width="10" height="70" />
      </g>
      <path d="M0 298h960v242H0z" fill="url(#road)" />
      <path d="M0 298h960v24H0z" fill="#bac1b8" />
      <path
        d="M0 456h960"
        stroke="#f0d56c"
        strokeWidth="7"
        strokeDasharray="62 38"
      />
      <path
        d="M460 320l-48 220M568 320l47 220"
        stroke="#f4f1e3"
        strokeWidth="6"
        strokeDasharray="30 24"
        opacity=".75"
      />
      <g fill="#f4f1e3" opacity=".92">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${76 + i * 95} 402h66l22 28H${66 + i * 95}z`} />
        ))}
      </g>

      <g filter="url(#scene-shadow)">
        <path
          d="M352 250q0-26 28-26h250q34 0 34 31v119q0 31-31 31H376q-25 0-25-26z"
          fill="#cb3f3b"
        />
        <path d="M377 248h258v77H377z" fill="#b8dce6" />
        <path
          d="M390 260h62v53h-62zM466 260h70v53h-70zM549 260h70v53h-70z"
          fill="#5a7a82"
        />
        <rect x="374" y="338" width="235" height="14" rx="7" fill="#f0d978" />
        <rect x="614" y="337" width="35" height="50" rx="4" fill="#e8ede6" />
        <circle cx="405" cy="407" r="25" fill="#273235" />
        <circle cx="405" cy="407" r="11" fill="#a9b3b0" />
        <circle cx="610" cy="407" r="25" fill="#273235" />
        <circle cx="610" cy="407" r="11" fill="#a9b3b0" />
      </g>

      <g transform="translate(264 290)" filter="url(#scene-shadow)">
        <circle
          cx="34"
          cy="100"
          r="30"
          fill="none"
          stroke="#1f2d30"
          strokeWidth="7"
        />
        <circle
          cx="105"
          cy="100"
          r="30"
          fill="none"
          stroke="#1f2d30"
          strokeWidth="7"
        />
        <path
          d="M34 100l31-43 40 43H34l20-55h34M65 57l22 43"
          fill="none"
          stroke="#e16f3c"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="74"
          cy="12"
          r="16"
          fill="#d6e25a"
          stroke="#536129"
          strokeWidth="3"
        />
        <path
          d="M72 28l-18 40 31 7 17-38M55 49L37 70M85 74l22 17"
          fill="none"
          stroke="#285d72"
          strokeWidth="10"
          strokeLinecap="round"
        />
      </g>

      <g transform="translate(98 268)" filter="url(#scene-shadow)">
        <path d="M0 40q65-72 132 0z" fill="#2d75bf" />
        <path d="M65 39v113" stroke="#354446" strokeWidth="6" />
        <circle cx="65" cy="68" r="16" fill="#9c624b" />
        <path d="M48 87h34l16 70H33z" fill="#e2ae74" />
        <path
          d="M45 155l-10 48M83 155l15 48"
          stroke="#28383b"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </g>

      <g transform="translate(666 300)" filter="url(#scene-shadow)">
        <path
          d="M6 46l28-29h90l30 29v39H6z"
          fill="#ded6c5"
          stroke="#384548"
          strokeWidth="5"
        />
        <path d="M43 26h72l17 20H29z" fill="#8eb1bd" />
        <circle cx="39" cy="86" r="16" fill="#263235" />
        <circle cx="124" cy="86" r="16" fill="#263235" />
      </g>
      <g transform="translate(806 315)" filter="url(#scene-shadow)">
        <path
          d="M6 37l22-25h82l28 25v36H6z"
          fill="#5c86a2"
          stroke="#354447"
          strokeWidth="5"
        />
        <path d="M36 20h65l17 17H24z" fill="#b9d3d8" />
        <circle cx="35" cy="75" r="14" fill="#263235" />
        <circle cx="111" cy="75" r="14" fill="#263235" />
      </g>

      <g transform="translate(718 397)" filter="url(#scene-shadow)">
        <ellipse cx="48" cy="44" rx="38" ry="22" fill="#9b653d" />
        <circle cx="17" cy="28" r="20" fill="#a96f43" />
        <path d="M6 16l-9-16 19 9M27 13L39 1l-4 20" fill="#72452e" />
        <circle cx="11" cy="26" r="3" fill="#161b1c" />
        <path
          d="M77 42q34-31 43-2"
          fill="none"
          stroke="#9b653d"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M30 59v22M64 59v22"
          stroke="#72452e"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>

      <g transform="translate(760 105)">
        <path d="M36 0v180" stroke="#303d3f" strokeWidth="10" />
        <rect x="0" y="24" width="72" height="116" rx="13" fill="#263437" />
        <circle cx="36" cy="52" r="18" fill="#ef4b4b" />
        <circle cx="36" cy="83" r="14" fill="#635f42" />
        <circle cx="36" cy="116" r="14" fill="#3b5944" />
      </g>
      <g opacity=".8" fill="#d8e4df">
        <circle cx="850" cy="270" r="12" />
        <circle cx="876" cy="260" r="8" />
        <circle cx="927" cy="285" r="10" />
      </g>

      {region && (
        <g className="scene-highlight">
          <rect
            x={region.x}
            y={region.y}
            width={region.w}
            height={region.h}
            rx="18"
            fill="none"
            stroke="#d9ef96"
            strokeWidth="8"
            strokeDasharray="14 10"
          />
          <rect
            x={region.x}
            y={region.y}
            width={region.w}
            height={region.h}
            rx="18"
            fill="#d9ef96"
            opacity=".12"
          />
        </g>
      )}
    </svg>
  );
}
