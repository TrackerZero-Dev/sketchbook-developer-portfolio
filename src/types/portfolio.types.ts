import type { MarginaliaDoodleKind } from '../utils/sketchPath';

export type LocaleCode = 'en' | 'es' | 'ur';
export type TextDirection = 'ltr' | 'rtl';

export type ThemeId = 'sketchbook' | 'blueprint' | 'chalkboard' | 'dotgrid';
export type PatternType = 'ruled' | 'grid' | 'chalk' | 'dotgrid';

export type LocalizedString = {
  en: string;
  es?: string;
  ur?: string;
};

export type LocalizedStringArray = {
  en: string[];
  es?: string[];
  ur?: string[];
};

export type ProjectCategory = 'Full-Stack' | 'Frontend' | 'Games & Canvas';

export type DiagramArchitectureType =
  | 'campus-queue'
  | 'code-collab'
  | 'api-gateway'
  | 'study-planner';

export interface ProjectChallenge {
  problem: LocalizedString;
  solution: LocalizedString;
  outcome: LocalizedString;
}

export interface DiagramSpec {
  leftNode: string;
  centerNode: string;
  rightNode: string;
  bottomNode: string;
  flowLabelTop: string;
  flowLabelSide: string;
}

export interface ProjectMarginAnnotation {
  doodleKinds: MarginaliaDoodleKind[];
  thought: LocalizedString;
  jottings: LocalizedStringArray;
}

export interface PortfolioProject {
  id: string;
  title: LocalizedString;
  category: ProjectCategory;
  shortSummary: LocalizedString;
  summary: LocalizedString;
  challengeSolved: ProjectChallenge;
  techStack: string[];
  diagramType: DiagramArchitectureType;
  diagramSpec: DiagramSpec;
  marginAnnotation: ProjectMarginAnnotation;
  peelCountLabel: LocalizedString;
  liveUrl?: string;
  githubUrl: string;
  featured: boolean;
  year: string;
}

export interface SkillTile {
  id: string;
  name: string;
  focus: LocalizedString;
}

export interface JourneyMilestone {
  id: string;
  period: string;
  type: 'education' | 'experience' | 'hackathon';
  title: LocalizedString;
  organization: LocalizedString;
  description: LocalizedString;
  highlights: LocalizedStringArray;
}

export interface DeveloperProfile {
  name: LocalizedString;
  monogram: string;
  role: LocalizedString;
  degreeBadge: LocalizedString;
  headline: LocalizedString;
  headlineHighlight: LocalizedString;
  shortBio: LocalizedString;
  location: LocalizedString;
  email: string;
  resumeUrl: string;
  availabilityNote: LocalizedString;
}

export interface PortfolioData {
  profile: DeveloperProfile;
  projects: PortfolioProject[];
  skills: SkillTile[];
  journey: JourneyMilestone[];
}

export interface ThemeDefinition {
  id: ThemeId;
  labelKey: ThemeId;
  isDark: boolean;
  patternType: PatternType;
  swatchColors: [string, string, string];
  cssVars: {
    '--bg-paper': string;
    '--bg-card': string;
    '--surface-muted': string;
    '--ink-primary': string;
    '--ink-secondary': string;
    '--accent-marker': string;
    '--accent-secondary': string;
    '--ink-on-accent': string;
    '--border-ink': string;
    '--tape-bg': string;
    '--pattern-color': string;
  };
}

export interface NavItemConfig {
  id: string;
  href: string;
  labelKey: 'projects' | 'toolbox' | 'journey' | 'contact';
}

export interface SocialLinkConfig {
  id: 'github' | 'linkedin' | 'email';
  labelKey: 'github' | 'linkedin' | 'email';
  href: string;
  external: boolean;
}

export interface SiteConfig {
  features: {
    enableCustomCursor: boolean;
  };
  defaultTheme: ThemeId;
  defaultLocale: LocaleCode;
  supportedLocales: LocaleCode[];
  availabilityStatusKey: 'openToRoles';
  navItems: NavItemConfig[];
  socialLinks: SocialLinkConfig[];
}

export interface LocaleDictionary {
  languageName: string;
  shortCode: string;
  dir: TextDirection;
  nav: {
    projects: string;
    toolbox: string;
    journey: string;
    contact: string;
    menuOpen: string;
    menuClose: string;
    themeLabel: string;
    toggleThemeLabel: string;
    settingsLabel: string;
    languageLabel: string;
    skipToContent: string;
  };
  themes: {
    sketchbook: string;
    blueprint: string;
    chalkboard: string;
    dotgrid: string;
  };
  settings: {
    title: string;
    themesHeading: string;
    inkCursorHeading: string;
    drawingsHeading: string;
    clearDrawings: string;
    noDrawingsNote: string;
    inkRemaining: string;
    inkEmptyHint: string;
    resetDefaults: string;
    features: {
      enableCustomCursor: { label: string; description: string };
    };
  };
  hero: {
    availabilityStamp: string;
    exploreProjects: string;
    getInTouch: string;
    downloadResume: string;
    marginNote: string;
    doodleCaption: string;
  };
  projects: {
    sectionTitle: string;
    sectionSubtitle: string;
    marginNote: string;
    filters: {
      all: string;
      fullStack: string;
      frontend: string;
      gamesCanvas: string;
    };
    featuredTag: string;
    liveDemo: string;
    sourceCode: string;
    viewCaseStudy: string;
    diagramLabel: string;
    toolsLabel: string;
    emptyState: string;
    modal: {
      closeLabel: string;
      problemHeading: string;
      solutionHeading: string;
      outcomeHeading: string;
      architectureHeading: string;
      stackHeading: string;
    };
  };
  toolbox: {
    sectionTitle: string;
    sectionSubtitle: string;
    marginNote: string;
  };
  journey: {
    sectionTitle: string;
    sectionSubtitle: string;
    marginNote: string;
    types: {
      education: string;
      experience: string;
      hackathon: string;
    };
  };
  contact: {
    sectionTitle: string;
    sectionSubtitle: string;
    marginNote: string;
    directHeading: string;
    copyEmail: string;
    emailCopied: string;
    openEmailApp: string;
    topicsHeading: string;
    topics: string[];
    formHeading: string;
    formHint: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      subjectLabel: string;
      subjectPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      submitButton: string;
      errors: {
        nameRequired: string;
        emailInvalid: string;
        messageTooShort: string;
      };
      successToast: string;
    };
    socialHeading: string;
    socialLabels: {
      github: string;
      linkedin: string;
      email: string;
    };
  };
  footer: {
    craftedNote: string;
    backToTop: string;
  };
  marginalia: {
    thoughts: {
      hero: string[];
      projects: string[];
      toolbox: string[];
      journey: string[];
      contact: string[];
    };
  };
}
