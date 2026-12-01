import { useEffect } from 'react';
import { ExternalLink, GitBranch, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useI18n } from '../context/I18nContext';
import type { PortfolioProject } from '../types/portfolio.types';
import { ProjectArchitectureDiagram } from './sketch/ProjectArchitectureDiagram';
import { SketchButton } from './sketch/SketchButton';

interface CaseStudyModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function CaseStudyModal({ project, onClose }: CaseStudyModalProps) {
  const { t, pickLocalized } = useI18n();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!project) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          {/* Modal Sheet */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 14, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.98 }
            }
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-sm p-6 sm:p-8"
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--ink-primary)',
              border: '2px solid var(--border-ink)',
              boxShadow: '6px 6px 0px var(--border-ink)',
            }}
          >
            {/* Header Row */}
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div
                  className="font-mono-tech mb-1.5 flex items-center gap-2 text-xs"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.year}</span>
                </div>
                <h2
                  id="case-study-modal-title"
                  className="font-sketch text-3xl font-bold leading-tight sm:text-4xl"
                >
                  {pickLocalized(project.title)}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.projects.modal.closeLabel}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: 'var(--surface-muted)',
                  color: 'var(--ink-primary)',
                  border: '1.5px solid var(--border-ink)',
                  outlineColor: 'var(--accent-marker)',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Summary */}
            <p
              className="mb-6 text-base leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {pickLocalized(project.summary)}
            </p>

            {/* Architecture Diagram */}
            <div className="mb-6">
              <h3
                className="font-mono-tech mb-2 text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {t.projects.modal.architectureHeading}
              </h3>
              <ProjectArchitectureDiagram project={project} size="expanded" />
            </div>

            {/* Engineering Case-Study Grid */}
            <div className="mb-6 space-y-4">
              <div
                className="rounded-sm p-4"
                style={{
                  backgroundColor: 'var(--surface-muted)',
                  border: '1px solid var(--border-ink)',
                }}
              >
                <h3
                  className="font-sketch mb-1 text-xl font-bold"
                  style={{ color: 'var(--accent-marker)' }}
                >
                  {t.projects.modal.problemHeading}
                </h3>
                <p
                  className="text-sm leading-relaxed sm:text-base"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {pickLocalized(project.challengeSolved.problem)}
                </p>
              </div>

              <div
                className="rounded-sm p-4"
                style={{
                  backgroundColor: 'var(--surface-muted)',
                  border: '1px solid var(--border-ink)',
                }}
              >
                <h3
                  className="font-sketch mb-1 text-xl font-bold"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {t.projects.modal.solutionHeading}
                </h3>
                <p
                  className="text-sm leading-relaxed sm:text-base"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {pickLocalized(project.challengeSolved.solution)}
                </p>
              </div>

              <div
                className="rounded-sm p-4"
                style={{
                  backgroundColor: 'var(--bg-paper)',
                  border: '1.5px dashed var(--accent-marker)',
                }}
              >
                <h3
                  className="font-sketch mb-1 text-xl font-bold"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {t.projects.modal.outcomeHeading}
                </h3>
                <p
                  className="text-sm leading-relaxed sm:text-base"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {pickLocalized(project.challengeSolved.outcome)}
                </p>
              </div>
            </div>

            {/* Tech Stack & Actions Footer */}
            <div
              className="flex flex-col gap-5 pt-5 sm:flex-row sm:items-center sm:justify-between"
              style={{ borderTop: '1px dashed var(--border-ink)' }}
            >
              <div>
                <h3
                  className="font-mono-tech mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {t.projects.modal.stackHeading}
                </h3>
                <div
                  className="font-mono-tech flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {project.techStack.map((tech, idx) => (
                    <span key={tech} className="inline-flex items-center gap-2">
                      <span>{tech}</span>
                      {idx < project.techStack.length - 1 && (
                        <span aria-hidden="true" style={{ color: 'var(--ink-secondary)' }}>
                          /
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <SketchButton
                  href={project.githubUrl}
                  external
                  variant="secondary"
                  seed={`${project.id}-modal-github`}
                >
                  <GitBranch size={15} />
                  <span>{t.projects.sourceCode}</span>
                </SketchButton>
                {project.liveUrl && (
                  <SketchButton
                    href={project.liveUrl}
                    external={!project.liveUrl.startsWith('#')}
                    variant="primary"
                    seed={`${project.id}-modal-live`}
                  >
                    <ExternalLink size={15} />
                    <span>{t.projects.liveDemo}</span>
                  </SketchButton>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
