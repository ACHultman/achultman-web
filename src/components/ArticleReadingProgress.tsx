import { useEffect, useRef, type RefObject } from 'react';
import styles from './Writing.module.css';

export default function ArticleReadingProgress({
    body,
}: {
    body: RefObject<HTMLDivElement | null>;
}) {
    const bar = useRef<HTMLProgressElement>(null);

    useEffect(() => {
        const article = body.current;
        const progress = bar.current;
        if (!article || !progress) return;

        let frame: number | undefined;
        function measure() {
            frame = undefined;
            if (!article || !progress) return;

            const { top, height } = article.getBoundingClientRect();
            const offset = 112;
            const distance = Math.max(1, height - window.innerHeight + offset);
            progress.value = Math.min(
                1,
                Math.max(0, (offset - top) / distance)
            );
        }
        function schedule() {
            frame ??= window.requestAnimationFrame(measure);
        }

        const resize = new ResizeObserver(schedule);
        resize.observe(article);
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        schedule();
        return () => {
            resize.disconnect();
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            if (frame !== undefined) window.cancelAnimationFrame(frame);
        };
    }, [body]);

    return (
        <progress
            ref={bar}
            className={styles.progress}
            max={1}
            value={0}
            aria-label="Article reading progress"
        />
    );
}
