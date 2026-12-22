import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { FiPause, FiPlay, FiRotateCcw, FiSkipForward } from 'react-icons/fi';
import { generateBubbleSortSteps } from '@data/sortingData';
import { toolPages } from '@data/toolPages';
import { TextLink } from '../Editorial';
import styles from './SortingDemo.module.css';

const steps = generateBubbleSortSteps([24, 45, 16, 34, 27, 52, 38]);
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeToMotionPreference(onChange: () => void) {
    const query = window.matchMedia(reducedMotionQuery);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

function allowsMotion() {
    return !window.matchMedia(reducedMotionQuery).matches;
}

export default function SortingDemo() {
    const chart = useRef<SVGSVGElement>(null);
    const [inView, setInView] = useState(false);
    const [paused, setPaused] = useState(false);
    const [index, setIndex] = useState(0);
    const motionAllowed = useSyncExternalStore(
        subscribeToMotionPreference,
        allowsMotion,
        () => false
    );
    const playing = motionAllowed && !paused;
    const complete = index === steps.length - 1;
    const step = steps[index]!;

    useEffect(() => {
        if (!chart.current) return;
        const observer = new IntersectionObserver(
            ([entry]) => setInView((entry?.intersectionRatio ?? 0) >= 0.25),
            { threshold: 0.25 }
        );
        observer.observe(chart.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!playing || !inView) return;
        const timer = window.setTimeout(
            () => setIndex((current) => (current + 1) % steps.length),
            complete ? 2000 : 560
        );
        return () => window.clearTimeout(timer);
    }, [complete, inView, index, playing]);

    return (
        <section
            className={`page-container ${styles.section}`}
            aria-labelledby="sorting-demo-title"
        >
            <div className={styles.intro}>
                <p className="eyebrow">From the tools</p>
                <h2 id="sorting-demo-title">Algorithms in motion.</h2>
                <p>
                    Watch bubble sort compare neighbors and swap them into
                    order. Pause to see what happens one step at a time.
                </p>
                <TextLink href="/tools">Explore all six tools</TextLink>
            </div>
            <div className={styles.demo}>
                <div className={styles.topline}>
                    <h3>Bubble sort</h3>
                    <span>
                        Step {index + 1} of {steps.length}
                    </span>
                </div>
                <svg
                    ref={chart}
                    className={styles.chart}
                    viewBox="0 0 350 146"
                    aria-hidden="true"
                >
                    <path
                        d="M0 40h350M0 80h350M0 120h350"
                        className={styles.grid}
                    />
                    {step.array.map((value, position) => (
                        <g
                            key={value}
                            className={styles.bar}
                            transform={`translate(${position * 50} 0)`}
                            data-phase={
                                step.swapping?.includes(position)
                                    ? 'swap'
                                    : step.comparing?.includes(position)
                                      ? 'compare'
                                      : step.sorted.includes(position)
                                        ? 'sorted'
                                        : undefined
                            }
                        >
                            <rect
                                x="8"
                                y={120 - value * 2}
                                width="34"
                                height={value * 2}
                                rx="4"
                            />
                            <text x="25" y="140" textAnchor="middle">
                                {value}
                            </text>
                        </g>
                    ))}
                </svg>
                <p
                    className={styles.description}
                    aria-live={playing ? 'off' : 'polite'}
                >
                    {step.description}
                    <span className={styles.screenReader}>
                        {'. Current order: '}
                        {step.array.join(', ')}.
                    </span>
                </p>
                <div className={styles.footer}>
                    <div className={styles.controls}>
                        {motionAllowed && (
                            <button
                                type="button"
                                onClick={() => setPaused(!paused)}
                            >
                                {paused ? (
                                    <FiPlay aria-hidden="true" />
                                ) : (
                                    <FiPause aria-hidden="true" />
                                )}
                                {paused ? 'Play' : 'Pause'}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                setPaused(true);
                                setIndex(
                                    (current) => (current + 1) % steps.length
                                );
                            }}
                        >
                            <FiSkipForward aria-hidden="true" />
                            Next step
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setPaused(true);
                                setIndex(0);
                            }}
                        >
                            <FiRotateCcw aria-hidden="true" />
                            Reset
                        </button>
                    </div>
                    <TextLink href={toolPages.sorting.path}>
                        Open sorting tool
                    </TextLink>
                </div>
            </div>
        </section>
    );
}
