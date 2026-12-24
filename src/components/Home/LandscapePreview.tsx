import { contours, layers, ridgeForLayer } from './landscapeStrokes';
import styles from './Home.module.css';

const width = 900;
const height = 600;
const xs = Array.from({ length: 76 }, (_, index) => index * 12);
const ridges = Array.from({ length: layers }, (_, layer) => {
    const { ridge, depth } = ridgeForLayer(xs, width, height, layer);
    return {
        id: `landscape-ridge-${layer}`,
        depth,
        path: ridge
            .map((y, index) => `${xs[index]},${Math.round(y)}`)
            .join(' '),
    };
});

export default function LandscapePreview() {
    return (
        <div className={styles.landscapePreview} aria-hidden="true">
            <span className={styles.previewSun} />
            <svg
                className={styles.landscape}
                viewBox="0 240 900 360"
                preserveAspectRatio="none"
                focusable="false"
            >
                <defs>
                    {ridges.map(({ id, path }) => (
                        <path key={id} id={id} d={`M${path}`} />
                    ))}
                </defs>
                {ridges.map(({ id, depth, path }) => (
                    <g key={id} fill="none" stroke="var(--art-ink)">
                        <path
                            d={`M${path}V${height}H0Z`}
                            fill="var(--art-sky)"
                            stroke="none"
                        />
                        {Array.from({ length: contours }, (_, line) => (
                            <use
                                key={line}
                                href={`#${id}`}
                                y={(line * height * 0.0065).toFixed(1)}
                                strokeWidth={line ? 0.8 : 1.4}
                                opacity={(
                                    (1 - line / contours) ** 1.5 *
                                    (0.3 + depth * 0.6)
                                ).toFixed(3)}
                            />
                        ))}
                    </g>
                ))}
            </svg>
        </div>
    );
}
