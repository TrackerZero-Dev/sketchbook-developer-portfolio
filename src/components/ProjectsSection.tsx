import { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, GitBranch } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { PORTFOLIO_DATA } from '../data/portfolio.data';
import type { PortfolioProject, ProjectCategory } from '../types/portfolio.types';
import {
  buildSeededMarginaliaDoodle,
  buildSeededUnderlinePath,
} from '../utils/sketchPath';
import { CaseStudyModal } from './CaseStudyModal';
import { MarkerHighlight } from './sketch/MarkerHighlight';
import { SketchCard } from './sketch/SketchCard';

type FilterValue = 'All' | ProjectCategory;

interface ProjectMarginNoteProps {
  project: PortfolioProject;
  index: number;
  cardOnLeft: boolean;
}

function ProjectMarginNote({
  project,
  index,
  cardOnLeft,
}: ProjectMarginNoteProps) {
  const { pickLocalized, pickLocalizedArray } = useI18n();
  const { marginAnnotation } = project;

  const { doodleSets, underlinePath } = useMemo(() => {
    return {
      doodleSets: marginAnnotation.doodleKinds.map((kind, doodleIdx) => ({
        kind,
        paths: buildSeededMarginaliaDoodle(
          `${project.id}-sticky-doodle-${doodleIdx}-${kind}`,
          kind
        ),
      })),
      underlinePath: buildSeededUnderlinePath(
        `${project.id}-note-underline`,
        180,
        8,
        2.1
      ),
    };
  }, [project.id, marginAnnotation.doodleKinds]);

  const jottings = pickLocalizedArray(marginAnnotation.jottings);
  const primaryDoodle = doodleSets[0];
  const secondaryDoodle = doodleSets[1];
  const tertiaryDoodle = doodleSets[2];

  return (
    <aside
      aria-label={`Notes on ${pickLocalized(project.title)}`}
      className={`flex flex-col justify-center gap-4 px-2 py-2 lg:px-4 ${
        cardOnLeft
          ? 'lg:order-2 lg:items-start lg:text-start'
          : 'lg:order-1 lg:items-end lg:text-end'
      }`}
    >
      {/* Top Doodle Cluster + Curved Hand-Drawn Arrow Pointing Toward Sticky Note */}
      <div
        className={`flex items-center gap-3 ${
          cardOnLeft ? 'flex-row' : 'flex-row lg:flex-row-reverse'
        }`}
      >
        <svg
          aria-hidden="true"
          width="56"
          height="26"
          viewBox="0 0 64 30"
          fill="none"
          className={`hidden shrink-0 lg:block ${
            cardOnLeft ? '' : '-scale-x-100'
          }`}
        >
          <path
            d="M 60 18 Q 34 6 8 16"
            stroke="var(--accent-marker)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 15 10 L 7 16 L 15 22"
            stroke="var(--accent-marker)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div
          className={`flex items-center gap-3 ${
            cardOnLeft ? '' : 'lg:flex-row-reverse'
          }`}
        >
          {primaryDoodle && (
            <svg
              aria-hidden="true"
              width="52"
              height="52"
              viewBox="0 0 44 44"
              fill="none"
              className={`shrink-0 overflow-visible ${
                cardOnLeft ? 'rotate-3' : '-rotate-3'
              }`}
            >
              {primaryDoodle.paths.map((pathD, pathIdx) => (
                <path
                  key={`${project.id}-d1-${pathIdx}`}
                  d={pathD}
                  stroke={
                    pathIdx === 0 ? 'var(--accent-marker)' : 'var(--border-ink)'
                  }
                  strokeOpacity={pathIdx === 0 ? 0.88 : 0.72}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </svg>
          )}

          {secondaryDoodle && (
            <svg
              aria-hidden="true"
              width="40"
              height="40"
              viewBox="0 0 44 44"
              fill="none"
              className={`-mt-3 shrink-0 overflow-visible ${
                cardOnLeft ? '-rotate-6' : 'rotate-6'
              }`}
            >
              {secondaryDoodle.paths.map((pathD, pathIdx) => (
                <path
                  key={`${project.id}-d2-${pathIdx}`}
                  d={pathD}
                  stroke={
                    pathIdx % 2 === 1
                      ? 'var(--accent-marker)'
                      : 'var(--ink-secondary)'
                  }
                  strokeOpacity="0.72"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </svg>
          )}

          <span
            className="font-mono-tech tabular-nums text-xs"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Note 0{index + 1}
          </span>
        </div>
      </div>

      {/* Main Handwritten Margin Thought */}
      <div className="max-w-sm">
        <p
          className="font-sketch text-2xl leading-snug sm:text-[1.65rem]"
          style={{ color: 'var(--ink-primary)' }}
        >
          {pickLocalized(marginAnnotation.thought)}
        </p>
        <svg
          aria-hidden="true"
          viewBox="0 0 180 14"
          preserveAspectRatio="none"
          className="mt-1 h-3 w-40 overflow-visible"
          style={{
            marginInlineStart: cardOnLeft ? '0' : 'auto',
          }}
        >
          <path
            d={underlinePath}
            fill="none"
            stroke="var(--accent-marker)"
            strokeOpacity="0.6"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Quick Handwritten Jottings + Third Related Doodle */}
      <div
        className={`flex items-center gap-4 ${
          cardOnLeft ? 'flex-row' : 'flex-row lg:flex-row-reverse'
        }`}
      >
        <ul
          className={`space-y-1.5 text-lg leading-tight ${
            cardOnLeft ? '' : 'lg:flex lg:flex-col lg:items-end'
          }`}
          style={{ color: 'var(--ink-secondary)' }}
        >
          {jottings.map((note) => (
            <li
              key={note}
              className={`font-sketch flex items-baseline gap-2 ${
                cardOnLeft ? '' : 'lg:flex-row-reverse'
              }`}
            >
              <span
                aria-hidden="true"
                style={{ color: 'var(--accent-marker)' }}
              >
                ~
              </span>
              <span>{note}</span>
            </li>
          ))}
        </ul>

        {tertiaryDoodle && (
          <svg
            aria-hidden="true"
            width="42"
            height="42"
            viewBox="0 0 44 44"
            fill="none"
            className={`shrink-0 overflow-visible ${
              cardOnLeft ? 'rotate-6' : '-rotate-6'
            }`}
          >
            {tertiaryDoodle.paths.map((pathD, pathIdx) => (
              <path
                key={`${project.id}-d3-${pathIdx}`}
                d={pathD}
                stroke={
                  pathIdx === 0 ? 'var(--accent-marker)' : 'var(--border-ink)'
                }
                strokeOpacity="0.68"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        )}
      </div>
    </aside>
  );
}

export function ProjectsSection() {
  const { t, pickLocalized } = useI18n();
  const [activeFilter, setActiveFilter] = useState<FilterValue>('All');
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);

  const filterOptions: Array<{ value: FilterValue; label: string }> = [
    { value: 'All', label: t.projects.filters.all },
    { value: 'Full-Stack', label: t.projects.filters.fullStack },
    { value: 'Frontend', label: t.projects.filters.frontend },
    { value: 'Games & Canvas', label: t.projects.filters.gamesCanvas },
  ];

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') {
      return PORTFOLIO_DATA.projects;
    }
    return PORTFOLIO_DATA.projects.filter(
      (project) => project.category === activeFilter
    );
  }, [activeFilter]);

  return (
    <section
      id="projects"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20"
    >
      {/* Section Header + Asymmetric Margin Note */}
      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-sketch mb-3 text-4xl font-bold tracking-tight sm:text-5xl">
            <MarkerHighlight variant="sweep" seed="projects-title-sweep">
              {t.projects.sectionTitle}
            </MarkerHighlight>
          </h2>
          <p
            className="max-w-2xl text-base leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {t.projects.sectionSubtitle}
          </p>
        </div>

        <p
          className="font-sketch hidden max-w-xs text-lg lg:block"
          style={{
            color: 'var(--ink-secondary)',
            borderInlineStart: '2px dashed var(--accent-marker)',
            paddingInlineStart: '0.75rem',
          }}
        >
          {t.projects.marginNote}
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label={t.projects.sectionTitle}
        className="mb-12 flex flex-wrap items-center gap-2"
      >
        {filterOptions.map((option) => {
          const isActive = activeFilter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilter(option.value)}
              className="min-h-[40px] cursor-pointer rounded-sm px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: isActive
                  ? 'var(--accent-marker)'
                  : 'var(--bg-card)',
                color: isActive
                  ? 'var(--ink-on-accent)'
                  : 'var(--ink-primary)',
                border: '1.5px solid var(--border-ink)',
                boxShadow: isActive ? '2px 2px 0px var(--border-ink)' : 'none',
                outlineColor: 'var(--accent-marker)',
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Alternating Concise Sticky-Note Cards + Paired Doodles & Thoughts */}
      {filteredProjects.length === 0 ? (
        <div
          className="rounded-sm p-8 text-center text-base"
          style={{
            backgroundColor: 'var(--bg-card)',
            color: 'var(--ink-secondary)',
            border: '1.5px dashed var(--border-ink)',
          }}
        >
          {t.projects.emptyState}
        </div>
      ) : (
        <div className="space-y-12 lg:space-y-16">
          {filteredProjects.map((project, index) => {
            const cardOnLeft = index % 2 === 0;
            return (
              <div
                key={project.id}
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
              >
                {/* Concise Sticky-Note Project Card (year & tool count revealed in corner peel) */}
                <div
                  className={`transition-transform duration-200 lg:col-span-6 ${
                    cardOnLeft
                      ? 'lg:order-1 lg:-rotate-[0.85deg] lg:hover:rotate-0'
                      : 'lg:order-2 lg:rotate-[0.85deg] lg:hover:rotate-0'
                  }`}
                >
                  <SketchCard
                    seed={project.id}
                    variant="sticky"
                    accent={cardOnLeft ? 'tape' : 'pin'}
                    cornerPeel={{
                      primary: project.year,
                      secondary: pickLocalized(project.peelCountLabel),
                    }}
                    interactive
                    onClick={() => setSelectedProject(project)}
                    ariaLabel={`${pickLocalized(project.title)} — ${t.projects.viewCaseStudy}`}
                  >
                    <article className="flex flex-col justify-between gap-4">
                      <div>
                        {/* Quiet Category Metadata (no year on front card) */}
                        <div
                          className="font-mono-tech mb-2 flex flex-wrap items-center gap-2 text-xs"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          <span>{project.category}</span>
                          {project.featured && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className="font-semibold"
                                style={{ color: 'var(--accent-marker)' }}
                              >
                                {t.projects.featuredTag}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Project Title */}
                        <h3 className="font-sketch mb-2.5 text-2xl font-bold leading-snug sm:text-[1.75rem]">
                          {pickLocalized(project.title)}
                        </h3>

                        {/* Concise 1-Line Sticky-Note Summary */}
                        <p
                          className="text-sm leading-relaxed sm:text-base"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          {pickLocalized(project.shortSummary)}
                        </p>
                      </div>

                      {/* Action Links Row */}
                      <div
                        className="flex flex-wrap items-center justify-between gap-3 pt-3"
                        style={{ borderTop: '1px dashed var(--border-ink)' }}
                      >
                        <span
                          className="inline-flex items-center gap-1.5 text-sm font-semibold"
                          style={{ color: 'var(--accent-marker)' }}
                        >
                          <BookOpen size={15} />
                          <span>{t.projects.viewCaseStudy}</span>
                        </span>

                        <div className="flex items-center gap-4">
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                            style={{
                              color: 'var(--ink-primary)',
                              outlineColor: 'var(--accent-marker)',
                            }}
                          >
                            <GitBranch size={14} />
                            <span>{t.projects.sourceCode}</span>
                          </a>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target={
                                project.liveUrl.startsWith('#')
                                  ? undefined
                                  : '_blank'
                              }
                              rel={
                                project.liveUrl.startsWith('#')
                                  ? undefined
                                  : 'noopener noreferrer'
                              }
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                              style={{
                                color: 'var(--ink-primary)',
                                outlineColor: 'var(--accent-marker)',
                              }}
                            >
                              <ExternalLink size={14} />
                              <span>{t.projects.liveDemo}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  </SketchCard>
                </div>

                {/* Paired Project Thoughts & Multiple Related Doodles on Opposite Side */}
                <div
                  className={`lg:col-span-6 ${
                    cardOnLeft ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <ProjectMarginNote
                    project={project}
                    index={index}
                    cardOnLeft={cardOnLeft}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Case Study Modal */}
      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
