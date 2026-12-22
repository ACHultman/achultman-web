import type { toolPages } from '../../data/toolPages';
import styles from './ToolPreview.module.css';

const previews = {
    sorting: {
        label: '01 / COMPARE & SWAP',
        drawing: (
            <>
                <path d="M28 110h264" stroke="#517069" />
                {[58, 37, 71, 48, 82, 94, 105, 113].map((height, index) => (
                    <rect
                        key={height}
                        x={36 + index * 32}
                        y={109 - height * 0.63}
                        width="24"
                        height={height * 0.63}
                        rx="3"
                        fill={
                            index === 2 || index === 3 ? '#f5bf78' : '#a9ceb1'
                        }
                    />
                ))}
            </>
        ),
    },
    'regex-tester': {
        label: '02 / FIND MATCHES',
        drawing: (
            <>
                <text x="28" y="65" fill="#a9ceb1">
                    /[A-Z]+/g
                </text>
                <rect
                    x="28"
                    y="80"
                    width="32"
                    height="24"
                    rx="4"
                    fill="#f5bf78"
                />
                <rect
                    x="135"
                    y="80"
                    width="32"
                    height="24"
                    rx="4"
                    fill="#f5bf78"
                />
                <text x="33" y="97" fill="#162923">
                    BC
                </text>
                <text x="70" y="97" fill="#e5efe5">
                    and
                </text>
                <text x="140" y="97" fill="#162923">
                    WA
                </text>
                <text x="202" y="97" fill="#a9ceb1">
                    2 matches
                </text>
            </>
        ),
    },
    compression: {
        label: '03 / ENCODE TEXT',
        drawing: (
            <>
                <text x="28" y="62" fill="#e5efe5">
                    AAAAAABBBCC
                </text>
                <path
                    d="M30 78h254m-5-5 5 5-5 5"
                    stroke="#517069"
                    fill="none"
                />
                <text x="28" y="107" fill="#f5bf78">
                    6A
                </text>
                <text x="67" y="107" fill="#a9ceb1">
                    3B
                </text>
                <text x="106" y="107" fill="#e5efe5">
                    2C
                </text>
                <text x="203" y="107" fill="#a9ceb1">
                    11 → 6
                </text>
            </>
        ),
    },
    'shader-editor': {
        label: '04 / RENDER PIXELS',
        drawing: (
            <>
                <text x="28" y="76" fill="#a9ceb1">
                    sin(uv)
                </text>
                <g transform="translate(210 80) rotate(-21)" fill="none">
                    <ellipse rx="71" ry="18" stroke="#a9ceb1" />
                    <ellipse rx="62" ry="23" stroke="#87b9b5" />
                    <ellipse rx="51" ry="27" stroke="#a9ceb1" />
                    <ellipse rx="38" ry="30" stroke="#f5bf78" />
                    <ellipse rx="24" ry="32" stroke="#f5bf78" />
                    <ellipse rx="11" ry="33" stroke="#e5efe5" />
                </g>
            </>
        ),
    },
    'step-sequencer': {
        label: '05 / BUILD A BEAT',
        drawing: (
            <>
                {['KICK', 'SNARE', 'HAT'].map((track, row) => (
                    <g key={track} transform={`translate(0 ${52 + row * 23})`}>
                        <text x="28" y="13" fill="#a9ceb1" fontSize="10">
                            {track}
                        </text>
                        {Array.from({ length: 8 }, (_, column) => (
                            <rect
                                key={column}
                                x={81 + column * 27}
                                width="19"
                                height="16"
                                rx="3"
                                fill={
                                    (row === 0 && column % 4 === 0) ||
                                    (row === 1 && column % 4 === 2)
                                        ? '#f5bf78'
                                        : row === 2 && column % 2 === 0
                                          ? '#a9ceb1'
                                          : '#315048'
                                }
                            />
                        ))}
                    </g>
                ))}
            </>
        ),
    },
    'neural-network': {
        label: '06 / CLASSIFY POINTS',
        drawing: (
            <>
                <path d="M28 114V45m0 69h264" stroke="#517069" fill="none" />
                <path
                    d="M106 114c51-6 11-56 87-69"
                    stroke="#e5efe5"
                    strokeDasharray="3 5"
                    fill="none"
                />
                <g fill="#a9ceb1">
                    <circle cx="61" cy="87" r="4" />
                    <circle cx="89" cy="67" r="4" />
                    <circle cx="110" cy="91" r="4" />
                    <circle cx="126" cy="55" r="4" />
                </g>
                <g fill="#f5bf78">
                    <path d="m174 100 5-5 5 5-5 5z" />
                    <path d="m194 73 5-5 5 5-5 5z" />
                    <path d="m234 89 5-5 5 5-5 5z" />
                    <path d="m264 57 5-5 5 5-5 5z" />
                </g>
            </>
        ),
    },
} satisfies Record<
    keyof typeof toolPages,
    { label: string; drawing: React.ReactNode }
>;

export default function ToolPreview({
    slug,
}: {
    slug: keyof typeof toolPages;
}) {
    const { label, drawing } = previews[slug];
    return (
        <svg
            className={styles.preview}
            viewBox="0 0 320 130"
            aria-hidden="true"
        >
            <text
                x="28"
                y="27"
                fontSize="10"
                letterSpacing="1.2"
                fill="#a9ceb1"
            >
                {label}
            </text>
            {drawing}
        </svg>
    );
}
