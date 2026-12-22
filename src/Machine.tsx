const series = (n: number) => Array.from({ length: n }, (_, i) => i);
function Box({
  x,
  y,
  w,
  h,
  d = 12,
  color = "#46515f",
  top = "#778491",
  side = "#29323e",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  d?: number;
  color?: string;
  top?: string;
  side?: string;
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke="#101720"
      strokeWidth=".9"
      strokeLinejoin="round"
    >
      <path fill={top} d={`M0 0l${d} -${d * 0.55}h${w}L${w} 0Z`} />
      <path
        fill={side}
        d={`M${w} 0l${d} -${d * 0.55}v${h}l-${d} ${d * 0.55}Z`}
      />
      <rect width={w} height={h} fill={color} rx="1" />
      <path d={`M1 ${h}V1H${w}`} fill="none" stroke="#ffffff45" />
    </g>
  );
}
export function Machine({
  index: i,
  active,
}: {
  index: number;
  active: boolean;
}) {
  const c = active ? "#ffb449" : "#58dfc7";
  return (
    <svg viewBox="0 0 200 154" aria-hidden="true">
      <ellipse cx="100" cy="132" rx="83" ry="11" fill="#080b10" opacity=".7" />
      <Box x={25} y={120} w={126} h={13} d={26} color="#27313c" />
      {series(10).map((n) => (
        <path
          key={n}
          d={`M${33 + n * 11} 124h6l-3 6h-6Z`}
          fill={n < 3 ? c : "#515e69"}
        />
      ))}
      {i === 0 && (
        <>
          {series(3).map((n) => (
            <g key={n} transform={`translate(0 ${-26 * n})`}>
              <path
                d="M44 86v20a49 13 0 0 0 98 0V86"
                fill="url(#metal)"
                stroke="#101419"
                strokeWidth="3"
              />
              <ellipse
                cx="93"
                cy="86"
                rx="49"
                ry="13"
                fill="#75818e"
                stroke="#1f2730"
                strokeWidth="2"
              />
              <path
                d="M50 99q26 12 76 5"
                stroke={c}
                strokeWidth="2"
                fill="none"
              />
              <circle cx="131" cy="100" r="2" fill={c} />
            </g>
          ))}
          <ellipse cx="93" cy="34" rx="38" ry="9" fill="#394553" />
          <ellipse cx="93" cy="34" rx="29" ry="6" fill="#242e38" stroke={c} />
          <defs>
            <linearGradient id="metal">
              <stop stopColor="#394655" />
              <stop offset=".3" stopColor="#697787" />
              <stop offset=".8" stopColor="#313945" />
              <stop offset="1" stopColor="#19212a" />
            </linearGradient>
          </defs>
        </>
      )}
      {i === 1 && (
        <>
          <Box x={45} y={42} w={97} h={75} d={19} color="#161f29" />
          <Box x={42} y={42} w={16} h={77} />
          <Box x={129} y={42} w={16} h={77} />
          <Box x={39} y={33} w={110} h={23} d={19} color="#47525e" />
          <rect x="51" y="40" width="57" height="9" rx="2" fill="#101820" />
          {series(7).map((n) => (
            <rect key={n} x={55 + n * 7} y="42" width="4" height="5" fill={c} />
          ))}
          <circle cx="136" cy="44" r="4" fill={c} />
          {series(3).map((n) => (
            <Box
              key={n}
              x={71}
              y={106 - n * 12}
              w={39}
              h={10}
              d={13}
              color="#926332"
              top="#ffd28b"
              side="#b47839"
            />
          ))}
          <path d="M59 58h69v35H59Z" fill={c} opacity=".12" />
          <path
            d="M59 88h69"
            stroke={c}
            strokeWidth="3"
            style={{ filter: "drop-shadow(0 0 5px orange)" }}
          />
        </>
      )}
      {i === 2 && (
        <>
          {series(3).map((n) => (
            <g key={n} transform={`translate(0 ${-29 * n})`}>
              <Box x={43} y={92} w={96} h={25} d={23} />
              <rect
                x="49"
                y="97"
                width="84"
                height="15"
                fill="#15202a"
                rx="2"
              />
              {series(12).map((k) => (
                <path
                  key={k}
                  d={`M${55 + k * 4} 100v9`}
                  stroke="#55636e"
                  strokeWidth="2"
                />
              ))}
              {[114, 124].map((x) => (
                <circle key={x} cx={x} cy="104" r="2.6" fill={c} />
              ))}
            </g>
          ))}
        </>
      )}
      {i === 3 && (
        <>
          <Box x={78} y={96} w={32} h={19} />
          <Box x={58} y={113} w={71} h={6} />
          <Box x={35} y={32} w={119} h={69} d={10} />
          <rect x="41" y="38" width="107" height="55" fill="#0e1c23" />
          {series(5).map((n) => (
            <path key={n} d={`M48 ${45 + n * 10}h94`} stroke="#25343d" />
          ))}
          <path d="M50 84L138 45" stroke={c} strokeWidth="2" />
          {series(18).map((n) => (
            <circle
              key={n}
              cx={51 + n * 5}
              cy={82 - n * 2.1 + Math.sin(n * 8) * 7}
              r="2"
              fill="#b5e9ed"
            />
          ))}
        </>
      )}
    </svg>
  );
}
