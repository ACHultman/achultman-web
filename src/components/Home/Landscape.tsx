import { useEffect, useRef } from 'react';
import { landscapeStrokes } from './landscapeStrokes';
import styles from './Home.module.css';

const paintingTime = 2200;

export default function Landscape() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const context = canvas?.getContext('2d');
        if (!canvas || !context) return;
        const intro = canvas.nextElementSibling!;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)');
        let frame = 0;
        let painted = '';

        const paint = () => {
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            const style = getComputedStyle(canvas);
            const palette = {
                sky: style.getPropertyValue('--art-sky').trim(),
                ink: style.getPropertyValue('--art-ink').trim(),
                sun: style.getPropertyValue('--art-sun').trim(),
            };
            const origin = canvas.getBoundingClientRect();
            const words = Array.from(
                intro.querySelectorAll('h1, p, a'),
                (element) => {
                    const box = element.getBoundingClientRect();
                    return {
                        right: box.right - origin.left,
                        bottom: box.bottom - origin.top,
                    };
                }
            );
            const key = [
                width,
                height,
                ...Object.values(palette),
                ...words.flatMap(Object.values),
            ].join();
            if (!width || !height || key === painted) return;
            const animate = !painted && !still.matches;
            painted = key;
            cancelAnimationFrame(frame);

            const scale = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = width * scale;
            canvas.height = height * scale;
            context.scale(scale, scale);
            const strokes = landscapeStrokes(width, height, palette, words);
            let next = 0;
            const drawUntil = (end: number) => {
                while (next < end) strokes[next++]!(context);
            };
            if (!animate) return drawUntil(strokes.length);
            let start: number | undefined;
            const step = (time: number) => {
                start ??= time;
                const progress = Math.min((time - start) / paintingTime, 1);
                drawUntil(Math.ceil(progress * strokes.length));
                if (progress < 1) frame = requestAnimationFrame(step);
            };
            frame = requestAnimationFrame(step);
        };

        // Fires on observe, which paints the first picture.
        const resize = new ResizeObserver(paint);
        resize.observe(canvas);
        resize.observe(intro);
        const theme = new MutationObserver(paint);
        theme.observe(document.body, { attributeFilter: ['class'] });
        return () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            theme.disconnect();
        };
    }, []);

    return <canvas ref={ref} className={styles.landscape} aria-hidden="true" />;
}
