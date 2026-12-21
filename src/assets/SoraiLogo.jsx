// Exact logo palette sampled from the Sorai flower emblem
export const SORAI_COLORS = {
  coral: '#EE6553',
  coralLight: '#F48272',
  yellow: '#FCD353',
  cream: '#FDF2D3',
  creamBg: '#FAF3E3',
  highlight: '#FFF9EC',
  ink: '#141414',
};

const OUTER_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const INNER_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];

export function SoraiSparkle({ className = 'w-10 h-10', animated = true }) {
  return (
    <svg
      className={`${className} ${animated ? 'sorai-sparkle' : ''}`}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {/* 4 radiating dashes */}
      <path d="M16 16L22 22" stroke={SORAI_COLORS.yellow} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M48 16L42 22" stroke={SORAI_COLORS.yellow} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M16 48L22 42" stroke={SORAI_COLORS.yellow} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M48 48L42 42" stroke={SORAI_COLORS.yellow} strokeWidth="3.2" strokeLinecap="round" />
      {/* Main 4-point starburst */}
      <path
        d="M32 6C34 22 42 30 58 32C42 34 34 42 32 58C30 42 22 34 6 32C22 30 30 22 32 6Z"
        fill={SORAI_COLORS.yellow}
        stroke={SORAI_COLORS.yellow}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Big expressive rubberhose eyes for Splash Phase 1 (Aptivo coral splash moodboard)
 */
export function SoraiEyes({ className = 'w-44 h-24', animated = true }) {
  return (
    <svg className={className} viewBox="0 0 200 110" fill="none" aria-label="Sorai eyes">
      {/* Subtle brows */}
      <path d="M44 18C52 10 68 10 76 16" stroke={SORAI_COLORS.ink} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M124 16C132 10 148 10 156 18" stroke={SORAI_COLORS.ink} strokeWidth="4.5" strokeLinecap="round" />

      {/* Left Eye */}
      <g className={animated ? 'sorai-blink' : ''} style={{ transformOrigin: '64px 58px' }}>
        <ellipse cx="64" cy="58" rx="28" ry="33" fill="#FFFDF7" stroke={SORAI_COLORS.ink} strokeWidth="5.5" />
        <g className={animated ? 'sorai-look' : ''}>
          {/* Retro pie-cut pupil */}
          <path
            d="M66 36C76 36 83 45 83 58C83 71 76 80 66 80C56 80 49 71 49 58C49 45 56 36 66 36ZM83 52L69 58L83 64Z"
            fill={SORAI_COLORS.ink}
            fillRule="evenodd"
          />
          <circle cx="59" cy="46" r="4" fill="#FFFDF7" />
        </g>
      </g>

      {/* Right Eye */}
      <g className={animated ? 'sorai-blink' : ''} style={{ transformOrigin: '136px 58px' }}>
        <ellipse cx="136" cy="58" rx="28" ry="33" fill="#FFFDF7" stroke={SORAI_COLORS.ink} strokeWidth="5.5" />
        <g className={animated ? 'sorai-look' : ''}>
          <path
            d="M138 36C148 36 155 45 155 58C155 71 148 80 138 80C128 80 121 71 121 58C121 45 128 36 138 36ZM155 52L141 58L155 64Z"
            fill={SORAI_COLORS.ink}
            fillRule="evenodd"
          />
          <circle cx="131" cy="46" r="4" fill="#FFFDF7" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Full animated Sorai flower logo matching the uploaded emblem
 */
export function SoraiLogo({ className = 'w-48 h-48', showSparkle = true, animated = true }) {
  const renderPetals = (isShadow = false) => (
    <g>
      {/* 8 small cream inner peeking petals */}
      {INNER_ANGLES.map((angle) => (
        <g key={`in-${angle}`} transform={`rotate(${angle} 160 184)`}>
          <path
            d="M140 128C136 96 146 78 160 78C174 78 184 96 180 128Z"
            fill={isShadow ? SORAI_COLORS.ink : SORAI_COLORS.cream}
            stroke={SORAI_COLORS.ink}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {!isShadow && (
            <path d="M160 118V93" stroke={SORAI_COLORS.ink} strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          )}
        </g>
      ))}

      {/* 8 large coral outer petals */}
      {OUTER_ANGLES.map((angle, i) => (
        <g key={`out-${angle}`} transform={`rotate(${angle} 160 184)`}>
          <path
            d="M132 134C120 82 136 52 160 52C184 52 200 82 188 134Z"
            fill={isShadow ? SORAI_COLORS.ink : SORAI_COLORS.coral}
            stroke={SORAI_COLORS.ink}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {!isShadow && (
            <>
              {/* Golden inner teardrop notch */}
              <path
                d="M153 128C152 104 156 90 160 90C164 90 168 104 167 128Z"
                fill={SORAI_COLORS.yellow}
                stroke={SORAI_COLORS.ink}
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Glossy cream shine arc */}
              <path
                d="M141 72C146 64 155 61 163 62"
                stroke={SORAI_COLORS.highlight}
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.95"
              />
              {/* Retro ink sketch detail */}
              <path
                d="M150 96L146 84M170 96L174 84"
                stroke={SORAI_COLORS.ink}
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity="0.85"
              />
              {i % 2 === 0 && <circle cx="176" cy="76" r="2.6" fill={SORAI_COLORS.ink} />}
            </>
          )}
        </g>
      ))}
    </g>
  );

  return (
    <svg
      className={`${className} overflow-visible select-none`}
      viewBox="0 0 320 340"
      fill="none"
      role="img"
      aria-label="Sorai logo"
    >
      {/* Floating golden starburst above flower */}
      {showSparkle && (
        <g transform="translate(132, 0)" className={animated ? 'sorai-sparkle' : ''} style={{ transformOrigin: '28px 28px' }}>
          <path d="M10 10L16 16" stroke={SORAI_COLORS.yellow} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M46 10L40 16" stroke={SORAI_COLORS.yellow} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M10 46L16 40" stroke={SORAI_COLORS.yellow} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M46 46L40 40" stroke={SORAI_COLORS.yellow} strokeWidth="3.5" strokeLinecap="round" />
          <path
            d="M28 4C30 19 37 26 52 28C37 30 30 37 28 52C26 37 19 30 4 28C19 26 26 19 28 4Z"
            fill={SORAI_COLORS.yellow}
          />
        </g>
      )}

      {/* Offset hard ink shadow */}
      <g transform="translate(11, 10)" className={animated ? 'sorai-breathe' : ''} style={{ transformOrigin: '160px 184px' }}>
        {renderPetals(true)}
        <circle cx="160" cy="184" r="56" fill={SORAI_COLORS.ink} />
      </g>

      {/* Main flower body */}
      <g className={animated ? 'sorai-breathe' : ''} style={{ transformOrigin: '160px 184px' }}>
        {renderPetals(false)}

        {/* Golden yellow circular face */}
        <circle cx="160" cy="184" r="56" fill={SORAI_COLORS.yellow} stroke={SORAI_COLORS.ink} strokeWidth="5.5" />

        {/* Eyebrows */}
        <path d="M128 158C134 152 142 152 146 156" stroke={SORAI_COLORS.ink} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M174 156C178 152 186 152 192 158" stroke={SORAI_COLORS.ink} strokeWidth="3.5" strokeLinecap="round" />

        {/* Left pie-cut eye */}
        <g className={animated ? 'sorai-blink' : ''} style={{ transformOrigin: '140px 176px' }}>
          <ellipse cx="140" cy="176" rx="14" ry="17" fill="#FFFDF7" stroke={SORAI_COLORS.ink} strokeWidth="4" />
          <g className={animated ? 'sorai-look-sm' : ''}>
            <path
              d="M141 164C146.5 164 150.5 169.3 150.5 176C150.5 182.7 146.5 188 141 188C135.5 188 131.5 182.7 131.5 176C131.5 169.3 135.5 164 141 164ZM150.5 172.5L142 176L150.5 179.5Z"
              fill={SORAI_COLORS.ink}
              fillRule="evenodd"
            />
          </g>
        </g>

        {/* Right pie-cut eye */}
        <g className={animated ? 'sorai-blink' : ''} style={{ transformOrigin: '180px 176px' }}>
          <ellipse cx="180" cy="176" rx="14" ry="17" fill="#FFFDF7" stroke={SORAI_COLORS.ink} strokeWidth="4" />
          <g className={animated ? 'sorai-look-sm' : ''}>
            <path
              d="M181 164C186.5 164 190.5 169.3 190.5 176C190.5 182.7 186.5 188 181 188C175.5 188 171.5 182.7 171.5 176C171.5 169.3 175.5 164 181 164ZM190.5 172.5L182 176L190.5 179.5Z"
              fill={SORAI_COLORS.ink}
              fillRule="evenodd"
            />
          </g>
        </g>

        {/* Happy cheek arcs & rosy blushes */}
        <path d="M123 194C128 190 135 190 139 194" stroke={SORAI_COLORS.ink} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M181 194C185 190 192 190 197 194" stroke={SORAI_COLORS.ink} strokeWidth="2.8" strokeLinecap="round" />
        <ellipse cx="129" cy="200" rx="9" ry="5" fill={SORAI_COLORS.coral} opacity="0.92" />
        <ellipse cx="191" cy="200" rx="9" ry="5" fill={SORAI_COLORS.coral} opacity="0.92" />

        {/* Big cheerful smile + tongue */}
        <path
          d="M145 202C145 215 151 221 160 221C169 221 175 215 175 202C168 205 152 205 145 202Z"
          fill={SORAI_COLORS.ink}
          stroke={SORAI_COLORS.ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M151 217C154 212 166 212 169 217C166 220 154 220 151 217Z" fill={SORAI_COLORS.coral} />
      </g>
    </svg>
  );
}
