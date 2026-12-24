import type { BlockObjectResponse } from '@notionhq/client';

export interface ArticleHeading {
    id: string;
    text: string;
    level: 2 | 3;
}

export function getArticleToc(blocks: BlockObjectResponse[]) {
    const headings: ArticleHeading[] = [];
    const byBlockId = new Map<string, ArticleHeading>();
    const used = new Set<string>();
    const nextSuffix = new Map<string, number>();

    function visit(items: BlockObjectResponse[]) {
        for (const block of items) {
            if (
                block.type === 'heading_1' ||
                block.type === 'heading_2' ||
                block.type === 'heading_3'
            ) {
                const content =
                    block.type === 'heading_1'
                        ? block.heading_1
                        : block.type === 'heading_2'
                          ? block.heading_2
                          : block.heading_3;
                const title = content.rich_text
                    .map((part) => part.plain_text)
                    .join('')
                    .trim();
                const base =
                    title
                        .normalize('NFKD')
                        .toLowerCase()
                        .replace(/\p{Mark}/gu, '')
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '') || 'section';
                let id = base;
                let suffix = nextSuffix.get(base) ?? 2;
                while (used.has(id)) id = `${base}-${suffix++}`;
                used.add(id);
                nextSuffix.set(base, suffix);
                const heading: ArticleHeading = {
                    id,
                    text: title || 'Untitled section',
                    level: block.type === 'heading_3' ? 3 : 2,
                };
                headings.push(heading);
                byBlockId.set(block.id, heading);
            }

            const content = block[block.type as keyof BlockObjectResponse] as
                { children?: BlockObjectResponse[] } | undefined;
            if (content?.children) visit(content.children);
        }
    }

    visit(blocks);
    return { headings, byBlockId };
}
