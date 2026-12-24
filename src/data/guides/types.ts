// Guide text is repo-authored. `backticks` render as inline code.
export type GuideBlock =
    | { type: 'text'; text: string }
    | { type: 'list'; items: string[]; ordered?: boolean }
    | { type: 'code'; language: string; file?: string; code: string }
    | { type: 'table'; head: string[]; rows: string[][] };

export interface GuideSection {
    id: string;
    title: string;
    blocks: GuideBlock[];
}

export interface Guide {
    slug: string;
    title: string;
    description: string;
    takeaway: string;
    updated: string;
    sections: GuideSection[];
    sources: { label: string; href: string }[];
}
