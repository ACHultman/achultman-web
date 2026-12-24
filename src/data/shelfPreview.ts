import type { Book, Bookmark } from '../types/notion';

export const previewBooks: Book[] = [
    {
        id: 'ddia',
        title: 'Designing Data-Intensive Applications',
        author: 'Martin Kleppmann',
        link: 'https://dataintensive.net/',
        cover: '/images/books/23463279.webp',
    },
    {
        id: 'refactoring',
        title: 'Refactoring',
        author: 'Martin Fowler',
        link: 'https://martinfowler.com/books/refactoring.html',
        cover: '/images/books/44936.webp',
    },
    {
        id: 'continuous-delivery',
        title: 'Continuous Delivery',
        author: 'Jez Humble and David Farley',
        link: 'https://continuousdelivery.com/',
        cover: '/images/books/8686650.webp',
    },
    {
        id: 'phoenix-project',
        title: 'The Phoenix Project',
        author: 'Gene Kim, Kevin Behr, and George Spafford',
        link: 'https://itrevolution.com/product/the-phoenix-project/',
        cover: '/images/books/17255186.webp',
    },
    {
        id: 'mythical-man-month',
        title: 'The Mythical Man-Month',
        author: 'Frederick P. Brooks Jr.',
        link: 'https://www.goodreads.com/book/show/13629.The_Mythical_Man_Month',
        cover: '/images/books/13629.webp',
    },
    {
        id: 'pragmatic-programmer',
        title: 'The Pragmatic Programmer',
        author: 'David Thomas and Andrew Hunt',
        link: 'https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/',
        cover: null,
    },
];

export const previewBookmarks: Bookmark[] = [
    {
        id: 'boring-tech',
        title: 'Choose Boring Technology',
        link: 'https://boringtechnology.club/',
        description:
            'A useful argument for saving your innovation budget for the problems that actually need it.',
        tags: ['Engineering', 'Systems'],
        lastEditedTime: '2025-02-18T00:00:00Z',
    },
    {
        id: 'a11y-project',
        title: 'The A11Y Project Checklist',
        link: 'https://www.a11yproject.com/checklist/',
        description:
            'A practical checklist for making web experiences more accessible, from page structure to motion.',
        tags: ['Accessibility', 'Web'],
        lastEditedTime: '2025-02-12T00:00:00Z',
    },
    {
        id: '12-factor',
        title: 'The Twelve-Factor App',
        link: 'https://12factor.net/',
        description:
            'A compact reference for building and operating services that travel well across environments.',
        tags: ['Engineering', 'Systems'],
        lastEditedTime: '2025-02-08T00:00:00Z',
    },
    {
        id: 'sqlite',
        title: 'When To Use SQLite',
        link: 'https://www.sqlite.org/whentouse.html',
        description:
            'A grounded look at when an embedded database is the simplest good answer.',
        tags: ['Engineering', 'Databases'],
        lastEditedTime: '2025-02-03T00:00:00Z',
    },
    {
        id: 'web-dev',
        title: 'Learn Performance',
        link: 'https://web.dev/learn/performance',
        description:
            'A walkthrough of what the browser does between a request and a usable page.',
        tags: ['Web', 'Performance'],
        lastEditedTime: '2025-01-28T00:00:00Z',
    },
    {
        id: 'design-systems',
        title: 'Design Tokens Community Group',
        link: 'https://www.designtokens.org/',
        description:
            'A central reference for exchanging design decisions between tools and platforms.',
        tags: ['Web', 'Design'],
        lastEditedTime: '2025-01-20T00:00:00Z',
    },
    {
        id: 'inclusive-components',
        title: 'Inclusive Components',
        link: 'https://inclusive-components.design/',
        description:
            'Patterns for building interface components that more people can use.',
        tags: ['Accessibility', 'Design'],
        lastEditedTime: '2025-01-15T00:00:00Z',
    },
    {
        id: 'mdn-grid',
        title: 'Basic Concepts of Grid Layout',
        link: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Basic_concepts_of_grid_layout',
        description:
            'A useful refresher on tracks, lines, and the implicit grid.',
        tags: ['Web', 'Design'],
        lastEditedTime: '2025-01-11T00:00:00Z',
    },
    {
        id: 'git-book',
        title: 'Pro Git',
        link: 'https://git-scm.com/book/en/v2',
        description:
            'The reference to reach for when a handful of Git commands is no longer enough.',
        tags: ['Engineering', 'Tools'],
        lastEditedTime: '2025-01-07T00:00:00Z',
    },
    {
        id: 'web-vitals',
        title: 'Web Vitals',
        link: 'https://web.dev/articles/vitals',
        description:
            'A field guide to measuring how a page feels for the people using it.',
        tags: ['Web', 'Performance'],
        lastEditedTime: '2025-01-04T00:00:00Z',
    },
    {
        id: 'postgres-explain',
        title: 'Using EXPLAIN',
        link: 'https://www.postgresql.org/docs/current/using-explain.html',
        description:
            'How to read the plan PostgreSQL chooses before tuning a query.',
        tags: ['Engineering', 'Databases'],
        lastEditedTime: '2024-12-28T00:00:00Z',
    },
    {
        id: 'writing-alt',
        title: 'An Alt Decision Tree',
        link: 'https://www.w3.org/WAI/tutorials/images/decision-tree/',
        description:
            'A quick test for what an image needs to say, if anything.',
        tags: ['Accessibility', 'Web'],
        lastEditedTime: '2024-12-18T00:00:00Z',
    },
    {
        id: 'local-first',
        title: 'Local-first Software',
        link: 'https://www.inkandswitch.com/local-first/',
        description:
            'Seven ideals for software that puts users in control of their data.',
        tags: ['Systems', 'Data ownership'],
        lastEditedTime: '2024-12-10T00:00:00Z',
    },
];
