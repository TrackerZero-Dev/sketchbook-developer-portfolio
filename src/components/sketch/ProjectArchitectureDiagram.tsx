import { useMemo } from 'react';
import { useI18n } from '../../context/I18nContext';
import type { PortfolioProject } from '../../types/portfolio.types';
import { buildSeededSketchRectPath } from '../../utils/sketchPath';

interface ProjectArchitectureDiagramProps {
  project: PortfolioProject;
  size?: 'compact' | 'expanded';
}

export function ProjectArchitectureDiagram({
  project,
  size = 'compact',
}: ProjectArchitectureDiagramProps) {
  const { t } = useI18n();
  const { diagramSpec, diagramType, id } = project;

  const paths = useMemo(() => {
    return {
      frame: buildSeededSketchRectPath(`${id}-diag-frame`, 420, 170, 6, 1.5),
      leftBox: buildSeededSketchRectPath(`${id}-left`, 108, 48, 2, 1.4),
      centerBox: buildSeededSketchRectPath(`${id}-center`, 124, 52, 2, 1.4),
      rightBox: buildSeededSketchRectPath(`${id}-right`, 108, 48, 2, 1.4),
      bottomBox: buildSeededSketchRectPath(`${id}-bottom`, 132, 34, 2, 1.2),
    };
  }, [id]);

  return (
    <div
      className="relative overflow-hidden rounded-sm p-2.5"
      style={{
        backgroundColor: 'var(--surface-muted)',
        border: '1px dashed var(--border-ink)',
      }}
    >
      <div
        className="font-mono-tech mb-1 flex items-center justify-between text-[11px]"
        style={{ color: 'var(--ink-secondary)' }}
      >
        <span>{t.projects.diagramLabel}</span>
        <span>{project.year}</span>
      </div>

      <div dir="ltr">
      <svg
        viewBox="0 0 420 170"
        className={`w-full overflow-visible ${size === 'expanded' ? 'h-48 sm:h-56' : 'h-32'}`}
        role="img"
        aria-label={`${t.projects.diagramLabel}: ${diagramSpec.leftNode} - ${diagramSpec.centerNode} - ${diagramSpec.rightNode}`}
      >
        {/* Subtle blueprint frame */}
        <path
          d={paths.frame}
          fill="var(--bg-card)"
          fillOpacity="0.65"
          stroke="var(--border-ink)"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Flow arrows (always LTR technical diagram orientation) */}
        <g>
          {/* Left -> Center Arrow */}
          <path
            d="M 125 60 Q 139 56 150 60"
            fill="none"
            stroke="var(--accent-marker)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 145 55 L 152 60 L 145 65"
            fill="none"
            stroke="var(--accent-marker)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="138"
            y="47"
            textAnchor="middle"
            className="font-mono-tech"
            fontSize="8.5"
            fill="var(--ink-secondary)"
          >
            {diagramSpec.flowLabelTop}
          </text>

          {/* Center -> Right Arrow */}
          <path
            d="M 274 60 Q 287 64 298 60"
            fill="none"
            stroke="var(--accent-marker)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 293 55 L 300 60 L 293 65"
            fill="none"
            stroke="var(--accent-marker)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="286"
            y="47"
            textAnchor="middle"
            className="font-mono-tech"
            fontSize="8.5"
            fill="var(--ink-secondary)"
          >
            {diagramSpec.flowLabelSide}
          </text>

          {/* Center -> Bottom Store Arrow */}
          <path
            d="M 212 88 Q 209 102 212 114"
            fill="none"
            stroke="var(--border-ink)"
            strokeWidth="1.7"
            strokeDasharray={diagramType === 'api-gateway' ? '3 3' : 'none'}
            strokeLinecap="round"
          />
          <path
            d="M 207 109 L 212 116 L 217 109"
            fill="none"
            stroke="var(--border-ink)"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Left Node */}
          <g transform="translate(16, 36)">
            <path
              d={paths.leftBox}
              fill="var(--bg-card)"
              stroke="var(--border-ink)"
              strokeWidth="1.8"
            />
            <text
              x="54"
              y="28"
              textAnchor="middle"
              className="font-mono-tech"
              fontSize="10"
              fontWeight="600"
              fill="var(--ink-primary)"
            >
              {diagramSpec.leftNode}
            </text>
          </g>

          {/* Center Node (highlighted) */}
          <g transform="translate(150, 34)">
            <path
              d={paths.centerBox}
              fill="var(--accent-secondary)"
              fillOpacity="0.28"
              stroke="var(--border-ink)"
              strokeWidth="2"
            />
            <text
              x="62"
              y="30"
              textAnchor="middle"
              className="font-mono-tech"
              fontSize="10"
              fontWeight="600"
              fill="var(--ink-primary)"
            >
              {diagramSpec.centerNode}
            </text>
          </g>

          {/* Right Node */}
          <g transform="translate(298, 36)">
            <path
              d={paths.rightBox}
              fill="var(--bg-card)"
              stroke="var(--border-ink)"
              strokeWidth="1.8"
            />
            <text
              x="54"
              y="28"
              textAnchor="middle"
              className="font-mono-tech"
              fontSize="10"
              fontWeight="600"
              fill="var(--ink-primary)"
            >
              {diagramSpec.rightNode}
            </text>
          </g>

          {/* Bottom Node */}
          <g transform="translate(146, 118)">
            <path
              d={paths.bottomBox}
              fill="var(--bg-card)"
              stroke="var(--accent-marker)"
              strokeWidth="1.7"
            />
            <text
              x="66"
              y="21"
              textAnchor="middle"
              className="font-mono-tech"
              fontSize="9.5"
              fontWeight="500"
              fill="var(--ink-primary)"
            >
              {diagramSpec.bottomNode}
            </text>
          </g>
        </g>
      </svg>
      </div>
    </div>
  );
}
