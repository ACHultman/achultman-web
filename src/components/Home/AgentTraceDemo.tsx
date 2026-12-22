import {
    Fragment,
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from 'react';
import { FiPause, FiPlay, FiRotateCcw, FiSkipForward } from 'react-icons/fi';
import { TextLink } from '../Editorial';
import styles from './AgentTraceDemo.module.css';

const trace = [
    {
        phase: 'Plan',
        title: 'Define stable ordering',
        summary:
            'Report rows with identical timestamps change order between refreshes. Keep newest-first ordering and use the row ID to break ties.',
        action: 'Task',
        output: ['“Make the daily report order deterministic.”'],
        tokens: '180',
        elapsed: '0.6 s',
    },
    {
        phase: 'Inspect',
        title: 'Read the report sorter',
        summary:
            'The comparator returns zero for tied timestamps, so those rows inherit whatever order the data source returned.',
        action: 'read_file · src/report.ts',
        output: [
            'return rows.toSorted(',
            '    (a, b) => b.time - a.time',
            ');',
        ],
        tokens: '420',
        elapsed: '1.2 s',
    },
    {
        phase: 'Reproduce',
        title: 'Get a failing regression test',
        summary:
            'Feed the same tied rows in opposite input orders. The report should return the same IDs both times.',
        action: 'run_tests · report ordering',
        output: [
            'FAIL  tied rows ignore input order',
            'expected [12, 19]',
            'received [19, 12]',
        ],
        tokens: '760',
        elapsed: '2.1 s',
    },
    {
        phase: 'Patch',
        title: 'Break ties on row ID',
        summary:
            'Change only the report comparator. Newer rows still come first; the ascending ID decides only when timestamps match.',
        action: 'apply_patch · src/report.ts',
        output: [
            '- (a, b) => b.time - a.time',
            '+ (a, b) => b.time - a.time ||',
            '+           a.id - b.id',
        ],
        tokens: '1,080',
        elapsed: '3.4 s',
    },
    {
        phase: 'Verify',
        title: 'Verify the fix; hold for review',
        summary:
            'The regression and existing ordering tests pass. The patch is ready for a person to review, not for the agent to merge.',
        action: 'run_tests · report suite',
        output: [
            'PASS  tied rows ignore input order',
            'PASS  newest rows come first',
            'PASS  source rows remain unchanged',
        ],
        tokens: '1,430',
        elapsed: '4.8 s',
    },
] as const;

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeToMotionPreference(onChange: () => void) {
    const query = window.matchMedia(reducedMotionQuery);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

function allowsMotion() {
    return !window.matchMedia(reducedMotionQuery).matches;
}

export default function AgentTraceDemo() {
    const output = useRef<HTMLPreElement>(null);
    const [inView, setInView] = useState(false);
    const [index, setIndex] = useState(0);
    const [playRequested, setPlayRequested] = useState(true);
    const motionAllowed = useSyncExternalStore(
        subscribeToMotionPreference,
        allowsMotion,
        () => false
    );
    const step = trace[index]!;
    const complete = index === trace.length - 1;
    const playing = motionAllowed && playRequested && !complete;

    useEffect(() => {
        if (!output.current) return;
        const observer = new IntersectionObserver(
            ([entry]) => setInView((entry?.intersectionRatio ?? 0) >= 0.5),
            { threshold: 0.5 }
        );
        observer.observe(output.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!playing || !inView) return;
        const timer = window.setTimeout(() => setIndex(index + 1), 3000);
        return () => window.clearTimeout(timer);
    }, [index, inView, playing]);

    return (
        <section
            className={`page-container ${styles.section}`}
            aria-labelledby="agent-trace-title"
        >
            <div className={styles.intro}>
                <p className="eyebrow">AI-assisted development</p>
                <h2 id="agent-trace-title">How an AI patch earns trust.</h2>
                <p>
                    Follow a simulated coding agent from bug report to tested
                    patch. See what it reads, what fails, and where a human
                    takes over.
                </p>
                <div className={styles.links}>
                    <TextLink href="/blog/ai-assisted-development-at-kopperfield">
                        How I use AI at work
                    </TextLink>
                    <TextLink href="/tools">Explore all six tools</TextLink>
                </div>
            </div>
            <div className={styles.demo}>
                <div className={styles.topline}>
                    <h3>Coding agent trace</h3>
                    <span>Simulated run</span>
                </div>
                <ol
                    className={styles.phases}
                    role="list"
                    aria-label="Agent phases"
                >
                    {trace.map(({ phase }, position) => (
                        <li
                            key={phase}
                            aria-current={
                                position === index ? 'step' : undefined
                            }
                            data-completed={position < index || undefined}
                        >
                            {phase}
                        </li>
                    ))}
                </ol>
                <div className={styles.step}>
                    <p className={styles.progress}>
                        Step {index + 1} of {trace.length}
                    </p>
                    <h4>{step.title}</h4>
                    <p>{step.summary}</p>
                    <div className={styles.console}>
                        <p>{step.action}</p>
                        <pre ref={output}>
                            <code>
                                {step.output.map((line, position) => (
                                    <Fragment key={line}>
                                        {position > 0 && '\n'}
                                        <span
                                            className={
                                                line.startsWith('-') ||
                                                line.startsWith('FAIL')
                                                    ? styles.warning
                                                    : line.startsWith('+') ||
                                                        line.startsWith('PASS')
                                                      ? styles.success
                                                      : undefined
                                            }
                                        >
                                            {line}
                                        </span>
                                    </Fragment>
                                ))}
                            </code>
                        </pre>
                    </div>
                </div>
                <dl
                    className={styles.telemetry}
                    aria-label="Simulated run telemetry"
                >
                    <div>
                        <dt>Tokens</dt>
                        <dd>{step.tokens}</dd>
                    </div>
                    <div>
                        <dt>Elapsed</dt>
                        <dd>{step.elapsed}</dd>
                    </div>
                    <div>
                        <dt>Merge gate</dt>
                        <dd>
                            {complete
                                ? 'Awaiting human review'
                                : 'Locked · checks pending'}
                        </dd>
                    </div>
                </dl>
                <p className={styles.screenReader} role="status">
                    {!playing &&
                        `Step ${index + 1} of ${trace.length}: ${step.title}. ${step.summary}`}
                </p>
                <div className={styles.controls}>
                    {motionAllowed && (
                        <button
                            type="button"
                            onClick={() => {
                                if (complete) setIndex(0);
                                setPlayRequested(!playing);
                            }}
                        >
                            {playing ? (
                                <FiPause aria-hidden="true" />
                            ) : (
                                <FiPlay aria-hidden="true" />
                            )}
                            {playing ? 'Pause' : complete ? 'Replay' : 'Play'}
                        </button>
                    )}
                    <button
                        type="button"
                        aria-disabled={complete}
                        onClick={() => {
                            if (complete) return;
                            setPlayRequested(false);
                            setIndex(index + 1);
                        }}
                    >
                        <FiSkipForward aria-hidden="true" />
                        Next step
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setPlayRequested(false);
                            setIndex(0);
                        }}
                    >
                        <FiRotateCcw aria-hidden="true" />
                        Reset
                    </button>
                </div>
            </div>
        </section>
    );
}
