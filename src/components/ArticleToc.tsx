import { useEffect, useState, type RefObject } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import type { ArticleHeading } from '../utils/articleToc';
import styles from './Writing.module.css';

export default function ArticleToc({
    headings,
    body,
}: {
    headings: ArticleHeading[];
    body: RefObject<HTMLDivElement | null>;
}) {
    const [active, setActive] = useState<string>();

    useEffect(() => {
        const article = body.current;
        if (!article || headings.length < 2) return;
        const targets = Array.from(
            article.querySelectorAll<HTMLElement>('h2[id], h3[id]')
        );
        const activationLine = 128;
        let frame: number | undefined;

        function measure() {
            frame = undefined;
            let current: string | undefined;
            for (const target of targets) {
                if (!target.getClientRects().length) continue;
                if (target.getBoundingClientRect().top > activationLine) break;
                current = target.id;
            }
            setActive(current);
        }
        function schedule() {
            frame ??= window.requestAnimationFrame(measure);
        }

        const observer = new IntersectionObserver(schedule, {
            rootMargin: `-${activationLine}px 0px 0px`,
        });
        for (const target of targets) observer.observe(target);
        window.addEventListener('scroll', schedule, { passive: true });
        schedule();
        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', schedule);
            if (frame !== undefined) window.cancelAnimationFrame(frame);
        };
    }, [body, headings]);

    if (headings.length < 2) return null;

    const list = (
        <ol className={styles.tocList}>
            {headings.map(({ id, text, level }) => (
                <li key={id} data-level={level}>
                    <a
                        href={`#${id}`}
                        aria-current={active === id ? 'location' : undefined}
                    >
                        {text}
                    </a>
                </li>
            ))}
        </ol>
    );

    return (
        <div className={styles.toc}>
            <nav className={styles.tocRail} aria-label="On this page">
                <p className={styles.eyebrow}>On this page</p>
                {list}
            </nav>
            <details className={styles.tocDrawer}>
                <summary>
                    On this page <FiChevronDown aria-hidden="true" />
                </summary>
                <nav aria-label="On this page">{list}</nav>
            </details>
        </div>
    );
}
