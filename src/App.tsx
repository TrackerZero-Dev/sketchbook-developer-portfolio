import { MotionConfig } from 'motion/react';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { JourneySection } from './components/JourneySection';
import { ProjectsSection } from './components/ProjectsSection';
import { CustomInkCursor } from './components/sketch/CustomInkCursor';
import { InkDrawingLayer } from './components/sketch/InkDrawingLayer';
import { InkDropOverlay } from './components/sketch/InkDropOverlay';
import { PaperGrainOverlay } from './components/sketch/PaperGrainOverlay';
import { ScrollInkPath } from './components/sketch/ScrollInkPath';
import { SketchbookNavbar } from './components/SketchbookNavbar';
import { ToolboxSection } from './components/ToolboxSection';
import { I18nProvider, useI18n } from './context/I18nContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { ThemeProvider } from './context/ThemeContext';

function PortfolioShell() {
  const { t, dir } = useI18n();

  return (
    <div
      dir={dir}
      className="paper-pattern-canvas relative min-h-screen overflow-x-clip"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-sm focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
        style={{
          backgroundColor: 'var(--accent-marker)',
          color: 'var(--ink-on-accent)',
        }}
      >
        {t.nav.skipToContent}
      </a>

      <PaperGrainOverlay />
      <ScrollInkPath />
      <InkDrawingLayer />
      <CustomInkCursor />
      <InkDropOverlay />

      <SketchbookNavbar />

      <main id="main-content" className="relative z-10">
        <HeroSection />
        <ProjectsSection />
        <ToolboxSection />
        <JourneySection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteSettingsProvider>
        <ThemeProvider>
          <I18nProvider>
            <PortfolioShell />
          </I18nProvider>
        </ThemeProvider>
      </SiteSettingsProvider>
    </MotionConfig>
  );
}
