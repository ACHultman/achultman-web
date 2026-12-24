import BlockCode from './RenderBlocks/BlockCode';
import type { Guide, GuideBlock } from '../data/guides';

function inline(text: string) {
    return text
        .split('`')
        .map((part, index) =>
            index % 2 ? <code key={index}>{part}</code> : part
        );
}

function Block({ block }: { block: GuideBlock }) {
    switch (block.type) {
        case 'text':
            return <p>{inline(block.text)}</p>;
        case 'list': {
            const List = block.ordered ? 'ol' : 'ul';
            return (
                <List>
                    {block.items.map((item) => (
                        <li key={item}>{inline(item)}</li>
                    ))}
                </List>
            );
        }
        case 'code':
            return (
                <figure>
                    {block.file && <figcaption>{block.file}</figcaption>}
                    <BlockCode text={block.code} language={block.language} />
                </figure>
            );
        case 'table':
            return (
                <div
                    className="article-table"
                    role="region"
                    aria-label={`${block.head.join(', ')} table`}
                    tabIndex={0}
                >
                    <table>
                        <thead>
                            <tr>
                                {block.head.map((cell) => (
                                    <th key={cell} scope="col">
                                        {cell}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {block.rows.map((row) => (
                                <tr key={row.join('|')}>
                                    {row.map((cell) => (
                                        <td key={cell}>{inline(cell)}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
    }
}

export default function GuideContent({
    sections,
}: {
    sections: Guide['sections'];
}) {
    return sections.map((section) => (
        <section key={section.id} id={section.id}>
            <h2>{section.title}</h2>
            {section.blocks.map((block, index) => (
                <Block key={index} block={block} />
            ))}
        </section>
    ));
}
