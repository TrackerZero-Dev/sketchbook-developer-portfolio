import type { PortfolioData } from '../types/portfolio.types';

export const PORTFOLIO_DATA: PortfolioData = {
  profile: {
    name: {
      en: 'Muhammad Azeem',
    },
    monogram: 'MA',
    role: {
      en: 'Web Developer',
    },
    degreeBadge: {
      en: 'B.S. Information Technology · Class of 2027',
    },
    headline: {
      en: 'Sketching reliable web systems from idea to browser.',
    },
    headlineHighlight: {
      en: 'reliable web systems',
    },
    shortBio: {
      en: 'Building TypeScript web apps, dynamic SVG profile widgets, game companion calculators, and retro browser games grounded in computer science fundamentals.',
    },
    location: {
      en: 'Gujranwala · Remote Ready',
    },
    email: 'azeemmughalking786@gmail.com',
    resumeUrl: '#contact',
    availabilityNote: {
      en: 'Available Summer 2027',
    },
  },
  projects: [
    {
      id: 'profile-pulse',
      title: {
        en: 'Profile Pulse — AniList Metrics & SVG Suite',
      },
      category: 'Full-Stack',
      shortSummary: {
        en: '3-tool AniList suite: live SVG hit counters, Markdown Studio & AniWrapped.',
      },
      summary: {
        en: 'AniList profile customization platform featuring real-time embeddable SVG visitor hit counters, custom status badges, a Markdown Studio layout builder, and AniWrapped anime journey infographics.',
      },
      challengeSolved: {
        problem: {
          en: 'AniList "About Me" bios only accept sanitized Markdown/HTML, preventing users from embedding interactive widgets or live visitor metrics cleanly.',
        },
        solution: {
          en: 'Built dynamic serverless SVG endpoints on Vercel paired with AniList data formatting, a visual Markdown Studio composer, and shareable AniWrapped summary cards.',
        },
        outcome: {
          en: 'Deployed live on Vercel with zero-config Markdown snippets that render crisp visitor counters, custom badges, and year-in-review visuals inside any AniList bio.',
        },
      },
      techStack: [
        'TypeScript',
        'React',
        'Next.js',
        'Tailwind CSS',
        'SVG API',
        'Vercel',
      ],
      diagramType: 'api-gateway',
      diagramSpec: {
        leftNode: 'AniList Bio',
        centerNode: 'SVG Badge API',
        rightNode: 'Live Hit SVG',
        bottomNode: 'AniWrapped Studio',
        flowLabelTop: 'IMG GET',
        flowLabelSide: 'Cache-Ctrl',
      },
      marginAnnotation: {
        doodleKinds: ['pulse-wave', 'bar-chart', 'sparkles'],
        thought: {
          en: 'Live SVG hit counters rendered straight inside AniList bios.',
        },
        jottings: {
          en: ['zero-JS markdown embeds', 'AniWrapped share cards'],
        },
      },
      peelCountLabel: {
        en: '3 tools',
      },
      liveUrl: 'https://profile-pulse.vercel.app',
      githubUrl: 'https://github.com/TrackerZero-Dev/Profile-Pulse',
      featured: true,
      year: '2026',
    },
    {
      id: 'ssc-companion',
      title: {
        en: 'SSC Companion — Subway Surfers City Toolkit',
      },
      category: 'Frontend',
      shortSummary: {
        en: '3-tool Subway Surfers City kit: CPM/RPPM math, upgrade/Lua planner & combo cards.',
      },
      summary: {
        en: 'Interactive web toolkit for Subway Surfers City featuring Coins Per Minute (CPM) & Raw Points Per Minute (RPPM) meta calculators, upgrade planners, a Lua helper generator, and themed combo card builders.',
      },
      challengeSolved: {
        problem: {
          en: 'Optimizing coin farming, speed-ramp multipliers, and star-perk upgrade paths meant juggling scattered spreadsheets instead of fast interactive comparisons.',
        },
        solution: {
          en: 'Engineered responsive TypeScript calculation models for CPM/RPPM efficiency, surfer & board upgrade cost planners, Lua snippet output, and themeable combo cards.',
        },
        outcome: {
          en: 'Shipped a fast, zero-friction web companion on Vercel letting players simulate farming setups, customize combo visuals, and plan upgrades in seconds.',
        },
      },
      techStack: [
        'TypeScript',
        'React',
        'Tailwind CSS',
        'Vite',
        'State Calculators',
        'Vercel',
      ],
      diagramType: 'study-planner',
      diagramSpec: {
        leftNode: 'Run Params',
        centerNode: 'CPM & RPPM Math',
        rightNode: 'Combo Card UI',
        bottomNode: 'Upgrade + Lua Gen',
        flowLabelTop: 'Compute',
        flowLabelSide: 'Render',
      },
      marginAnnotation: {
        doodleKinds: ['calc-grid', 'coin-stack', 'starburst'],
        thought: {
          en: 'Turning spreadsheet speed-ramp math into instant run comparisons.',
        },
        jottings: {
          en: ['CPM & RPPM efficiency', 'custom combo cards + Lua'],
        },
      },
      peelCountLabel: {
        en: '3 tools',
      },
      liveUrl: 'https://ssc-companion.vercel.app',
      githubUrl: 'https://github.com/TrackerZero-Dev/ssc-companion',
      featured: true,
      year: '2026',
    },
    {
      id: 'retro-arcade-board',
      title: {
        en: 'Retro Arcade Board — Classic Browser Games',
      },
      category: 'Games & Canvas',
      shortSummary: {
        en: '8 classic retro arcade and board games powered by modular TypeScript engines.',
      },
      summary: {
        en: 'Collection of 8 classic retro-styled arcade and board games written in TypeScript, built around deterministic turn & collision engines, crisp pixel aesthetics, and responsive keyboard controls.',
      },
      challengeSolved: {
        problem: {
          en: 'Mixing arcade reflex loops with grid-based board rules in one browser suite easily leads to tangled UI timers and inconsistent input handling.',
        },
        solution: {
          en: 'Separated pure TypeScript game state machines and board rules from the Canvas/DOM renderer, keeping frame updates, collision checks, and score tracking modular.',
        },
        outcome: {
          en: 'Delivered a cohesive 8-game TypeScript arcade board with snappy keyboard responsiveness and clean reusable game-loop primitives.',
        },
      },
      techStack: [
        'TypeScript',
        'HTML5 Canvas',
        'React',
        'Game State Engine',
        'CSS Grid',
      ],
      diagramType: 'code-collab',
      diagramSpec: {
        leftNode: 'Input / Keys',
        centerNode: 'Game State Loop',
        rightNode: 'Canvas Render',
        bottomNode: 'Arcade Scoreboard',
        flowLabelTop: 'Tick 60Hz',
        flowLabelSide: 'Draw Frame',
      },
      marginAnnotation: {
        doodleKinds: ['gamepad', 'pixel-heart', 'code-brackets'],
        thought: {
          en: 'Pure TypeScript game state machines decoupled from Canvas pixels.',
        },
        jottings: {
          en: ['8 arcade & board classics', '60Hz loop & collision checks'],
        },
      },
      peelCountLabel: {
        en: '8 games',
      },
      githubUrl: 'https://github.com/TrackerZero-Dev/Retro-Arcade-Board',
      featured: false,
      year: '2025',
    },
    {
      id: 'sketchbook-portfolio',
      title: {
        en: 'Sketchbook Portfolio — Interactive Ink Site',
      },
      category: 'Frontend',
      shortSummary: {
        en: 'Hand-drawn portfolio with 4 paper themes, nib ink drawing & sticky-note spreads.',
      },
      summary: {
        en: 'Hand-drawn developer sketchbook featuring 4 paper themes, seeded SVG ink borders, a fountain-pen nib cursor that draws and smoothly siphons strokes in 1s, alternating sticky-note project spreads, and scroll-spawned marginalia.',
      },
      challengeSolved: {
        problem: {
          en: 'Random SVG wobble normally flickers across React re-renders, and interactive drawing overlays can easily block text selection, clicks, or accessibility.',
        },
        solution: {
          en: 'Built a deterministic FNV-1a seeded PRNG for stable hand-drawn borders, paired with a pointer-capture ink canvas, 1s hold-to-siphon reserve tracking, and View Transition theme drops.',
        },
        outcome: {
          en: 'Produced a tactile, Vercel-ready portfolio across Sketchbook, Blueprint, Chalkboard, and Dotgrid themes with zero UI framework bloat.',
        },
      },
      techStack: [
        'React 19',
        'TypeScript',
        'Tailwind CSS v4',
        'Motion',
        'SVG Geometry',
        'Vite',
      ],
      diagramType: 'campus-queue',
      diagramSpec: {
        leftNode: 'Pointer + PRNG',
        centerNode: 'Ink Canvas + Path',
        rightNode: '4 Paper Themes',
        bottomNode: 'Scroll Marginalia',
        flowLabelTop: 'Draw Ink',
        flowLabelSide: '1s Siphon',
      },
      marginAnnotation: {
        doodleKinds: ['pen-nib', 'ink-bottle', 'sparkles'],
        thought: {
          en: 'Seeded FNV-1a paths so hand-drawn ink borders never flicker.',
        },
        jottings: {
          en: ['4 paper themes & 8 skill tiles', 'drag to sketch, hold 1s to siphon'],
        },
      },
      peelCountLabel: {
        en: '4 themes',
      },
      githubUrl: 'https://github.com/TrackerZero-Dev',
      featured: true,
      year: '2026',
    },
  ],
  skills: [
    {
      id: 'typescript',
      name: 'TypeScript',
      focus: {
        en: 'Strict types, calculators & game state engines',
      },
    },
    {
      id: 'react-next',
      name: 'React & Next.js',
      focus: {
        en: 'Modular UI, routing & serverless endpoints',
      },
    },
    {
      id: 'tailwind',
      name: 'Tailwind CSS',
      focus: {
        en: 'Responsive styling & multi-theme tokens',
      },
    },
    {
      id: 'canvas-svg',
      name: 'Canvas & SVG',
      focus: {
        en: 'Game loops, motion & dynamic vector graphics',
      },
    },
    {
      id: 'apis',
      name: 'APIs & GraphQL',
      focus: {
        en: 'AniList data, hit counters & edge caching',
      },
    },
    {
      id: 'vite-vercel',
      name: 'Vite & Vercel',
      focus: {
        en: 'Fast ESM builds, Git workflows & edge deploy',
      },
    },
    {
      id: 'data-analytics',
      name: 'Data Analytics',
      focus: {
        en: 'Metric modeling, data analysis & clear insights',
      },
    },
    {
      id: 'ai-essentials',
      name: 'AI Essentials',
      focus: {
        en: 'Prompt workflows, model fundamentals & tooling',
      },
    },
  ],
  journey: [
    {
      id: 'bsit-degree',
      period: '2023 — 2027',
      type: 'education',
      title: {
        en: 'B.S. in Information Technology',
      },
      organization: {
        en: 'Undergraduate Coursework · Gujranwala',
      },
      description: {
        en: 'Core academic focus on Web Engineering, Data Structures & Algorithms, Database Systems, Operating Systems, and Human-Computer Interaction.',
      },
      highlights: {
        en: [
          'Applying CS fundamentals directly to browser rendering & state design',
          'Building modular TypeScript web projects alongside semester labs',
        ],
      },
    },
    {
      id: 'open-source-builds',
      period: '2025 — Present',
      type: 'experience',
      title: {
        en: 'Independent Web Apps & Tools',
      },
      organization: {
        en: 'GitHub & Vercel Shipped Projects',
      },
      description: {
        en: 'Designing and deploying focused web utilities — from AniList SVG metrics in Profile Pulse to CPM/RPPM calculators in SSC Companion.',
      },
      highlights: {
        en: [
          'Shipped Profile Pulse & SSC Companion live on Vercel',
          'Built dynamic SVG endpoints, Markdown builders & combo visualizers',
        ],
      },
    },
    {
      id: 'interactive-canvas-craft',
      period: '2025 — 2026',
      type: 'hackathon',
      title: {
        en: 'Canvas Games & Tactile SVG Interfaces',
      },
      organization: {
        en: 'Retro Arcade Board & Sketchbook Portfolio',
      },
      description: {
        en: 'Exploring deterministic game loops, retro arcade mechanics, and hand-drawn SVG/Canvas interaction patterns without heavy UI frameworks.',
      },
      highlights: {
        en: [
          'Built Retro Arcade Board with modular TypeScript game state engines',
          'Crafted seeded SVG borders & siphonable fountain-pen ink drawing UX',
        ],
      },
    },
  ],
};
