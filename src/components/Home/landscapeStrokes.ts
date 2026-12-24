export interface Palette {
    sky: string;
    ink: string;
    sun: string;
}

type Stroke = (context: CanvasRenderingContext2D) => void;

const random = (n: number) => {
    const value = Math.sin(n * 127.1) * 43758.5453;
    return value - Math.floor(value);
};

const noise = (x: number) => {
    const i = Math.floor(x);
    const t = x - i;
    const smooth = t * t * (3 - 2 * t);
    return random(i) + (random(i + 1) - random(i)) * smooth;
};

const fractal = (x: number) =>
    noise(x) * 0.62 + noise(x * 2.3) * 0.26 + noise(x * 5.7) * 0.12;

export const layers = 6;
export const contours = 30;

export function ridgeForLayer(
    xs: number[],
    width: number,
    height: number,
    layer: number
) {
    const depth = layer / (layers - 1);
    const base = height * (0.66 + depth * 0.26);
    const spread = Math.max(width, 900);
    const ridge = xs.map((x) => {
        const peak = fractal((x / spread) * (3.4 + layer * 0.5) + layer * 19);
        return base - (peak - 0.3) * height * (0.27 - depth * 0.1);
    });
    return { depth, base, ridge };
}

// The same size always yields the same picture, which slides down when words
// reach into the sun.
export function landscapeStrokes(
    width: number,
    height: number,
    { sky, ink, sun }: Palette,
    words: { right: number; bottom: number }[]
): Stroke[] {
    const sunX = width * 0.72;
    const sunY = height * 0.58;
    const radius = Math.min(width * 0.2, height * 0.17);
    const drop = Math.max(
        0,
        ...words
            .filter(({ right }) => right > sunX - radius)
            .map(({ bottom }) => bottom + 16 - (sunY - radius))
    );
    const strokes: Stroke[] = [
        (context) => {
            context.fillStyle = sky;
            context.fillRect(0, 0, width, height);
            context.translate(0, drop);
            context.fillStyle = sun;
            context.beginPath();
            context.arc(sunX, sunY, radius, 0, Math.PI * 2);
            context.fill();
        },
    ];
    const xs: number[] = [];
    for (let x = 0; x < width + 4; x += 4) xs.push(x);

    for (let layer = 0; layer < layers; layer++) {
        const { depth, base, ridge } = ridgeForLayer(xs, width, height, layer);
        const trace = (context: CanvasRenderingContext2D, ys: number[]) => {
            context.beginPath();
            ys.forEach((y, i) => context.lineTo(xs[i]!, y));
        };

        strokes.push((context) => {
            trace(context, ridge);
            context.lineTo(width + 4, height);
            context.lineTo(0, height);
            context.closePath();
            context.fillStyle = sky;
            context.fill();
            const wash = context.createLinearGradient(
                0,
                base - height * 0.14,
                0,
                base + height * 0.1
            );
            wash.addColorStop(0, ink);
            wash.addColorStop(1, sky);
            context.globalAlpha = 0.05 + depth * 0.12;
            context.fillStyle = wash;
            context.fill();
            context.globalAlpha = 1;
        });

        for (let line = 0; line < contours; line++) {
            const fade = 1 - line / contours;
            const ys = ridge.map(
                (y, i) =>
                    y +
                    line * height * 0.0065 +
                    (noise(xs[i]! * 0.011 + line * 0.21 + layer * 7) - 0.5) *
                        line *
                        2.2
            );
            strokes.push((context) => {
                trace(context, ys);
                context.strokeStyle = ink;
                context.lineWidth = line ? 0.8 : 1.4;
                context.globalAlpha = fade ** 1.5 * (0.3 + depth * 0.6);
                context.stroke();
                context.globalAlpha = 1;
            });
        }
    }
    return strokes;
}
