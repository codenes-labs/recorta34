export function LogoMark({ size = 33 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <g fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 22V14a4 4 0 0 1 4-4h8" />
        <path d="M42 10h8a4 4 0 0 1 4 4v8" />
        <path d="M54 42v8a4 4 0 0 1-4 4h-8" />
        <path d="M22 54h-8a4 4 0 0 1-4-4v-8" />
      </g>
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fontFamily="DM Sans, Arial, sans-serif"
        fontWeight="800"
        fontSize="22"
        fill="white"
      >
        34
      </text>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="brand" aria-label="recorta34">
      <LogoMark />
      <span>
        recorta<span className="text-primary">34</span>
      </span>
    </span>
  );
}
