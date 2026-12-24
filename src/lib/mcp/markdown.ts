import type {
    BlockObjectResponse,
    RichTextItemResponse,
} from '@notionhq/client';
import type { Guide, GuideBlock } from '../../data/guides/types';
import { safeUrl } from '../../utils/safeUrl';

// Plain-text Markdown for MCP clients. It mirrors the block types and URL
// rules of src/components/RenderBlocks; nothing here is rendered as HTML.
type BlockContent = {
    rich_text?: RichTextItemResponse[];
    caption?: RichTextItemResponse[];
    children?: BlockObjectResponse[];
    language?: string;
    url?: string;
    external?: { url: string };
    file?: { url: string };
    cells?: RichTextItemResponse[][];
    has_column_header?: boolean;
    checked?: boolean;
};

const MAX_DEPTH = 6;

function contentOf(block: BlockObjectResponse): BlockContent {
    return (block as unknown as Record<string, BlockContent>)[block.type] || {};
}

const plain = (text: RichTextItemResponse[] = []) =>
    text.map((part) => part.plain_text).join('');

function fence(code: string, language = '') {
    const longest = Math.max(
        2,
        ...(code.match(/`+/g) ?? []).map((run) => run.length)
    );
    const marks = '`'.repeat(longest + 1);
    return `${marks}${language}\n${code}\n${marks}`;
}

function richText(text: RichTextItemResponse[] = []) {
    return text
        .map((part) => {
            let value = part.plain_text;
            if (!value.trim()) return value;
            const annotations = part.annotations;
            if (annotations?.code) value = `\`${value}\``;
            if (annotations?.bold) value = `**${value}**`;
            if (annotations?.italic) value = `*${value}*`;
            if (annotations?.strikethrough) value = `~~${value}~~`;
            const href = safeUrl(
                part.href ||
                    (part.type === 'text' ? part.text.link?.url : undefined),
                true
            );
            return href ? `[${value}](${href})` : value;
        })
        .join('');
}

const indent = (text: string, prefix: string) =>
    text
        .split('\n')
        .map((line) => (line ? prefix + line : line))
        .join('\n');

const cell = (text: string) =>
    text.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, ' ');

function tableRows(rows: string[][], header: boolean) {
    const [first, ...rest] = rows;
    if (!first) return '';
    const line = (row: string[]) => `| ${row.map(cell).join(' | ')} |`;
    const head = header ? first : first.map(() => '');
    return [
        line(head),
        line(first.map(() => '---')),
        ...(header ? rest : rows).map(line),
    ].join('\n');
}

function block(item: BlockObjectResponse, depth: number): string {
    const content = contentOf(item);
    const text = richText(content.rich_text);
    const children =
        content.children?.length && depth < MAX_DEPTH
            ? blocks(content.children, depth + 1)
            : '';
    const withChildren = (value: string) =>
        [value, children].filter(Boolean).join('\n\n');
    switch (item.type) {
        case 'paragraph':
            return withChildren(text);
        case 'heading_1':
        case 'heading_2':
            return withChildren(`## ${text}`);
        case 'heading_3':
            return withChildren(`### ${text}`);
        case 'quote':
        case 'callout':
            return indent(withChildren(text), '> ').replace(/^$/gm, '>');
        case 'toggle':
            return withChildren(`**${text}**`);
        case 'to_do':
            return withChildren(`- [${content.checked ? 'x' : ' '}] ${text}`);
        case 'divider':
            return '---';
        case 'code':
            return fence(
                plain(content.rich_text),
                (content.language || '').replace(/[^\w+#.-]/g, '')
            );
        case 'image': {
            // Notion file URLs are signed and expire; a caption is more useful
            // to a reader that cannot see the picture anyway.
            const caption = plain(content.caption);
            return caption ? `[Image: ${caption}]` : '[Image]';
        }
        case 'table':
            return tableRows(
                (content.children || []).map((row) =>
                    (contentOf(row).cells || []).map((value) => richText(value))
                ),
                Boolean(content.has_column_header)
            );
        case 'bookmark':
        case 'link_preview':
        case 'embed':
        case 'pdf':
        case 'video':
        case 'audio':
        case 'file': {
            const href = safeUrl(
                content.url || content.external?.url || content.file?.url
            );
            if (!href) return '';
            const caption = plain(content.caption);
            return `[${caption || `Open ${item.type}: ${new URL(href).hostname}`}](${href})`;
        }
        default:
            return withChildren(content.rich_text ? text : '');
    }
}

function blocks(items: BlockObjectResponse[], depth = 0): string {
    const output: string[] = [];
    for (let i = 0; i < items.length; i++) {
        const item = items[i]!;
        if (
            item.type !== 'bulleted_list_item' &&
            item.type !== 'numbered_list_item'
        ) {
            output.push(block(item, depth));
            continue;
        }
        const type = item.type;
        const lines: string[] = [];
        let number = 1;
        for (; items[i]?.type === type; i++) {
            const content = contentOf(items[i]!);
            const marker = type === 'numbered_list_item' ? `${number++}.` : '-';
            const nested =
                content.children?.length && depth < MAX_DEPTH
                    ? '\n' + indent(blocks(content.children, depth + 1), '    ')
                    : '';
            lines.push(`${marker} ${richText(content.rich_text)}${nested}`);
        }
        i--;
        output.push(lines.join('\n'));
    }
    return output.filter(Boolean).join('\n\n');
}

export function notionBlocksToMarkdown(items: BlockObjectResponse[]): string {
    return blocks(items);
}

function guideBlock(item: GuideBlock): string {
    switch (item.type) {
        case 'text':
            return item.text;
        case 'list':
            return item.items
                .map(
                    (value, i) => `${item.ordered ? `${i + 1}.` : '-'} ${value}`
                )
                .join('\n');
        case 'code':
            return [
                item.file ? `\`${item.file}\`` : '',
                fence(item.code, item.language),
            ]
                .filter(Boolean)
                .join('\n\n');
        case 'table':
            return tableRows([item.head, ...item.rows], true);
    }
}

export function guideToMarkdown(guide: Guide, baseUrl: string): string {
    return [
        guide.takeaway,
        ...guide.sections.flatMap((section) => [
            `## ${section.title}`,
            ...section.blocks.map(guideBlock),
        ]),
        '## Sources and further reading',
        guide.sources
            .map(
                ({ label, href }) =>
                    `- [${label}](${href.startsWith('/') ? baseUrl + href : href})`
            )
            .join('\n'),
    ].join('\n\n');
}
