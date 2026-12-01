import { useI18n } from '../../context/I18nContext';

export function DeveloperDoodle() {
  const { t } = useI18n();

  return (
    <figure className="relative mx-auto w-full max-w-md select-none">
      <svg
        viewBox="0 0 420 340"
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label={t.hero.doodleCaption}
      >
        {/* Background loose notebook sheet */}
        <path
          d="M 38 42 Q 210 34 382 44 Q 388 180 378 296 Q 212 304 42 294 Q 34 170 38 42 Z"
          fill="var(--bg-card)"
          stroke="var(--border-ink)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Masking tape corner */}
        <path
          d="M 176 26 L 246 22 L 248 46 L 174 49 Z"
          fill="var(--tape-bg)"
          stroke="var(--border-ink)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Hand-drawn laptop screen frame */}
        <path
          d="M 96 92 Q 210 86 322 93 Q 326 168 320 228 Q 210 232 98 227 Q 93 160 96 92 Z"
          fill="var(--surface-muted)"
          stroke="var(--border-ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Inner browser / terminal sketch */}
        <path
          d="M 110 108 L 308 109"
          stroke="var(--border-ink)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="118" cy="100" r="3" fill="var(--accent-marker)" />
        <circle cx="129" cy="100" r="3" fill="var(--accent-secondary)" />
        <circle
          cx="140"
          cy="100"
          r="3"
          fill="none"
          stroke="var(--border-ink)"
          strokeWidth="1.3"
        />

        {/* Left card inside screen: Profile Pulse wave + SVG badge lines */}
        <path
          d="M 118 124 Q 160 121 196 125 Q 197 156 195 186 Q 156 188 119 185 Z"
          fill="var(--bg-card)"
          stroke="var(--border-ink)"
          strokeWidth="1.6"
        />
        <path
          d="M 126 153 L 138 153 L 145 137 L 154 167 L 162 146 L 169 153 L 186 153"
          fill="none"
          stroke="var(--accent-marker)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 128 173 L 176 173"
          stroke="var(--ink-secondary)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Right stack inside screen: SSC Companion multiplier & Retro Arcade D-pad */}
        <rect
          x="216"
          y="126"
          width="76"
          height="24"
          rx="4"
          fill="var(--accent-secondary)"
          fillOpacity="0.45"
          stroke="var(--border-ink)"
          strokeWidth="1.5"
        />
        <path
          d="M 227 138 L 243 138 M 255 134 L 263 142 M 263 134 L 255 142 M 271 138 L 281 138"
          fill="none"
          stroke="var(--ink-primary)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M 254 150 L 254 168 M 249 163 L 254 169 L 259 163"
          fill="none"
          stroke="var(--accent-marker)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="216"
          y="172"
          width="76"
          height="26"
          rx="4"
          fill="var(--bg-card)"
          stroke="var(--border-ink)"
          strokeWidth="1.5"
        />
        {/* Mini retro D-pad & A/B dots */}
        <path
          d="M 234 179 L 234 191 M 228 185 L 240 185"
          stroke="var(--ink-primary)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="268" cy="187" r="2.4" fill="var(--accent-marker)" />
        <circle cx="277" cy="182" r="2.4" fill="var(--ink-primary)" />

        {/* Code brackets motif */}
        <path
          d="M 128 202 L 120 210 L 128 218 M 148 202 L 156 210 L 148 218 M 141 200 L 135 220"
          fill="none"
          stroke="var(--accent-marker)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Laptop keyboard base */}
        <path
          d="M 74 232 L 344 232 L 364 264 Q 210 272 56 264 Z"
          fill="var(--bg-card)"
          stroke="var(--border-ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 184 248 L 236 248"
          stroke="var(--ink-secondary)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Coffee mug sketch on desk corner */}
        <path
          d="M 332 192 Q 350 189 366 193 L 364 226 Q 348 231 334 226 Z"
          fill="var(--bg-card)"
          stroke="var(--border-ink)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M 365 198 Q 378 201 376 212 Q 374 220 364 218"
          fill="none"
          stroke="var(--border-ink)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M 342 180 Q 346 172 341 164 M 354 179 Q 359 170 354 162"
          fill="none"
          stroke="var(--accent-marker)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Pencil resting diagonally */}
        <path
          d="M 62 280 L 142 276 L 154 281 L 142 286 L 62 288 Z"
          fill="var(--accent-secondary)"
          fillOpacity="0.6"
          stroke="var(--border-ink)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <figcaption
        className="font-sketch mt-2 text-center text-lg"
        style={{ color: 'var(--ink-secondary)' }}
      >
        {t.hero.doodleCaption}
      </figcaption>
    </figure>
  );
}
