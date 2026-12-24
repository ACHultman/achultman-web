import { useEffect, useRef } from 'react';
import LandscapePreview from './LandscapePreview';
import { landscapeStrokes } from './landscapeStrokes';
import styles from './Home.module.css';

export default function Landscape() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const context = canvas?.getContext('2d');
        if (!canvas || !context) return;
        const intro = canvas.nextElementSibling!;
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
            painted = key;

            const scale = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = width * scale;
            canvas.height = height * scale;
            context.scale(scale, scale);
            for (const stroke of landscapeStrokes(
                width,
                height,
                palette,
                words
            ))
                stroke(context);
            canvas.dataset.painted = '';
        };

        paint();
        const resize = new ResizeObserver(paint);
        resize.observe(canvas);
        resize.observe(intro);
        const theme = new MutationObserver(paint);
        theme.observe(document.body, { attributeFilter: ['class'] });
        return () => {
            resize.disconnect();
            theme.disconnect();
        };
    }, []);

    return (
        <>
            <LandscapePreview />
            <canvas ref={ref} className={styles.landscape} aria-hidden="true" />
        </>
    );
}
