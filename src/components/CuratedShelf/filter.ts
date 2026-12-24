export type ShelfEntry<T> = {
    item: T;
    text: string;
    facets: string[];
};

function normalize(text: string) {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function shelfEntry<T>(
    item: T,
    fields: string[],
    facets: string[]
): ShelfEntry<T> {
    return { item, text: normalize(fields.join(' ')), facets };
}

export function filterShelf<T>(
    entries: ShelfEntry<T>[],
    query: string,
    facet: string
) {
    const terms = normalize(query.trim())
        .split(/\s+/)
        .filter(Boolean)
        .map((term) => term.replace(/^www\.(?=[a-z0-9-]+\.[a-z0-9])/, ''));
    return entries.filter(
        (entry) =>
            (!facet || entry.facets.includes(facet)) &&
            terms.every((term) => entry.text.includes(term))
    );
}

export function shelfFacets(entries: ShelfEntry<unknown>[]) {
    const counts = new Map<string, number>();
    for (const { facets } of entries) {
        for (const facet of new Set(facets)) {
            counts.set(facet, (counts.get(facet) ?? 0) + 1);
        }
    }
    return counts;
}
