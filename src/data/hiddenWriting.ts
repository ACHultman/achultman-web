// Articles withheld from the site even though Notion still marks them as
// published. Notion is the source of truth for writing, so the cleaner fix is
// to clear each page's `Published` date there. Until then, this list keeps them
// out of the archive, RSS feed, sitemap, public API, related links, and their
// own URLs, which return 404 exactly as an unpublished Notion page would.
//
// To bring one back, delete its line. Matching is by slug: the Notion `Slug`
// property, or the slugified title when that property is empty. Retitling a
// page that has no `Slug` property changes its slug and would un-hide it.
export const hiddenWritingSlugs: readonly string[] = [
    // The October 18–23, 2024 batch.
    'building-real-time-applications-with-react-and-websockets', // 2024-10-18
    'getting-started-with-ai-driven-development-tools-and-techniques', // 2024-10-18
    'how-to-build-a-scalable-react-app-with-next-js-and-typescript', // 2024-10-18
    'security-is-fun-10-cybersecurity-practices-every-developer-should-know', // 2024-10-18
    'top-mistakes-to-avoid-when-deploying-react-apps-to-production', // 2024-10-18
    'react-compound-components-vs-render-props-vs-custom-hooks', // 2024-10-20
    'optimizing-frontend-performance-beyond-lighthouse-scores', // 2024-10-23
];

export function isHiddenWriting(slug: string): boolean {
    return hiddenWritingSlugs.includes(slug);
}
