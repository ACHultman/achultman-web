import { type ReactNode, useEffect, useState } from 'react';
import {
    calibrationProfiles,
    clipPrompts,
    demoExposure,
    monthlyCarryingCost,
    properties,
} from './productDemoData';
import styles from './ProductDemo.module.css';

function Demo({
    name,
    note,
    children,
}: {
    name: string;
    note: string;
    children: ReactNode;
}) {
    return (
        <div
            className={styles.demo}
            role="group"
            aria-label={`${name} preview`}
        >
            <header className={styles.header}>
                <span>{name}</span>
                <span>{note}</span>
            </header>
            <div className={styles.body}>{children}</div>
        </div>
    );
}

const currency = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
});

function Tenurel() {
    const [selected, setSelected] = useState(0);
    const property = properties[selected] ?? properties[0];

    return (
        <Demo name="Tenurel" note="Sample property report">
            <label className={styles.field}>
                <span>Choose a property</span>
                <select
                    value={selected}
                    onChange={(event) =>
                        setSelected(Number(event.target.value))
                    }
                >
                    {properties.map(({ name }, index) => (
                        <option key={name} value={index}>
                            {name}
                        </option>
                    ))}
                </select>
            </label>
            <div className={styles.readout} aria-live="polite">
                <p className={styles.label}>Est. monthly carrying cost · CAD</p>
                <p className={styles.value}>
                    {currency.format(monthlyCarryingCost(property.costs))}
                </p>
                <p className={styles.note}>
                    Mortgage {currency.format(property.costs[0])} · Strata{' '}
                    {currency.format(property.costs[1])} · Tax{' '}
                    {currency.format(property.costs[2])}
                </p>
                <p className={styles.finding}>{property.finding}</p>
            </div>
            <details className={styles.details} key={property.name}>
                <summary>Read source evidence</summary>
                <p className={styles.label}>{property.source}</p>
                <blockquote>“{property.evidence}”</blockquote>
                <p className={styles.note}>{property.question}</p>
            </details>
        </Demo>
    );
}

type ClipPrompt = (typeof clipPrompts)[number];

function Clip({
    scene,
    playing,
}: {
    scene: ClipPrompt['scene'];
    playing: boolean;
}) {
    const coast = scene === 'coast';

    return (
        <svg
            className={styles.scene}
            viewBox="0 0 400 160"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label={
                coast
                    ? 'Illustrated coast at dusk'
                    : 'Illustrated city skyline at night'
            }
        >
            <path fill={coast ? '#dfa795' : '#383b59'} d="M0 0h400v160H0z" />
            <g className={styles.pan} data-playing={playing}>
                {coast ? (
                    <>
                        <circle cx="266" cy="56" r="26" fill="#f7dfab" />
                        <path
                            fill="#6d7882"
                            d="M-25 116 62 65l62 25 32-12 62 36 88-24 122 24v66H-25z"
                        />
                        <path
                            fill="#31585b"
                            d="M-25 112q70-28 157-5t142 15 146-12v80H-25z"
                        />
                        <path
                            fill="#adaca0"
                            d="m226 130 74-2-8 4-74 2zm42 12 96-2-14 4-95 2z"
                        />
                        <path fill="#182e36" d="M-20 114q85-13 160 66H-20z" />
                    </>
                ) : (
                    <>
                        <circle cx="293" cy="42" r="19" fill="#e9dcae" />
                        <path
                            fill="#656581"
                            d="M-25 92h47V79h31v18h24V68h37v19h42v63H-25zm241 16h27V74h41v18h38V65h24v37h20V85h50v70H216z"
                        />
                        <path
                            fill="#222c42"
                            d="M-25 121h53v-15h33v20h31V90h52v31h33V59h52v28h47v35h24v-16h54v12h66v62H-25z"
                        />
                        <path
                            stroke="#f2c99b"
                            strokeWidth="3"
                            strokeDasharray="6 7"
                            d="M99 102h39m-39 11h39m45-39h40m-40 12h40m-40 12h40m14 3h32m-32 12h32m38 9h39"
                        />
                        <path fill="#111c2b" d="M-25 145h450v35H-25z" />
                    </>
                )}
            </g>
        </svg>
    );
}

type Stage = 'Queued' | 'Rendering' | 'Ready';

function Parallax() {
    const [selected, setSelected] = useState(0);
    const [job, setJob] = useState<{ clip: ClipPrompt; stage: Stage }>();
    const [playing, setPlaying] = useState(false);
    const busy = job?.stage === 'Queued' || job?.stage === 'Rendering';

    useEffect(() => {
        if (!job || job.stage === 'Ready') return;

        const nextStage = job.stage === 'Queued' ? 'Rendering' : 'Ready';
        const timeout = setTimeout(
            () => setJob({ ...job, stage: nextStage }),
            job.stage === 'Queued' ? 350 : 600
        );
        return () => clearTimeout(timeout);
    }, [job]);

    return (
        <Demo name="Parallax Studio" note="Local render simulation">
            <label className={styles.field}>
                <span>Choose a prompt</span>
                <select
                    value={selected}
                    onChange={(event) =>
                        setSelected(Number(event.target.value))
                    }
                >
                    {clipPrompts.map(({ prompt }, index) => (
                        <option key={prompt} value={index}>
                            {prompt}
                        </option>
                    ))}
                </select>
            </label>
            <div className={styles.actions}>
                <button
                    type="button"
                    aria-disabled={busy}
                    onClick={() => {
                        if (busy) return;
                        setPlaying(false);
                        setJob({
                            clip: clipPrompts[selected] ?? clipPrompts[0],
                            stage: 'Queued',
                        });
                    }}
                >
                    Render sample
                </button>
                <p role="status">
                    {job ? `${job.clip.name} · ${job.stage}` : 'No render yet'}
                </p>
            </div>
            <div className={styles.frame}>
                {job?.stage === 'Ready' ? (
                    <Clip scene={job.clip.scene} playing={playing} />
                ) : (
                    <p>
                        {busy
                            ? 'Preparing your sample…'
                            : 'Your sample will appear here.'}
                    </p>
                )}
            </div>
            <button
                className={styles.playback}
                type="button"
                disabled={job?.stage !== 'Ready'}
                onClick={() => setPlaying(!playing)}
            >
                {playing ? 'Pause motion' : 'Play motion'}
            </button>
            <p className={styles.still}>Still preview · reduced motion</p>
            <p className={styles.note}>
                Sample animation only. No AI job is sent.
            </p>
        </Demo>
    );
}

function Earbud() {
    const [profile, setProfile] = useState(0);
    const [gain, setGain] = useState(-10);
    const { estimatedSpl, dosePercent } = demoExposure(
        (calibrationProfiles[profile] ?? calibrationProfiles[0]).referenceSpl,
        gain
    );

    return (
        <Demo name="Earbud" note="Silent metering simulation">
            <label className={styles.field}>
                <span>Calibration profile</span>
                <select
                    value={profile}
                    onChange={(event) => setProfile(Number(event.target.value))}
                >
                    {calibrationProfiles.map(({ name }, index) => (
                        <option key={name} value={index}>
                            {name}
                        </option>
                    ))}
                </select>
            </label>
            <label className={styles.field}>
                <span className={styles.gainLabel}>
                    Sample gain <span aria-hidden="true">{gain} dB</span>
                </span>
                <input
                    type="range"
                    min="-30"
                    max="6"
                    step="1"
                    value={gain}
                    aria-valuetext={`${gain} dB`}
                    onChange={(event) => setGain(event.target.valueAsNumber)}
                />
            </label>
            <div className={styles.readout}>
                <p className={styles.label}>
                    Estimate · 30-minute sample session
                </p>
                <output className={styles.value}>
                    {estimatedSpl} dB SPL <span>·</span>{' '}
                    {dosePercent.toFixed(1)}% dose
                </output>
                <meter
                    aria-label="Estimated sound pressure level"
                    min={50}
                    max={100}
                    value={estimatedSpl}
                />
            </div>
            <p className={styles.note}>
                Simulated readings, not a measurement or hearing-safety advice.
            </p>
        </Demo>
    );
}

export default function ProductDemo({ slug }: { slug: string }) {
    switch (slug) {
        case 'property-intelligence':
            return <Tenurel />;
        case 'parallax-studio':
            return <Parallax />;
        case 'earbud':
            return <Earbud />;
        default:
            return null;
    }
}
