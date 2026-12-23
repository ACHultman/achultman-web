import { useState } from 'react';
import { TextLink } from './Editorial';
import styles from './ConsultingEngagements.module.css';

const tiers = {
    advisory: {
        name: 'Advisory',
        duration: '1–2 weeks',
        scope: 'For teams deciding what to build, or whether AI belongs in the workflow at all.',
        deliverables:
            'A workflow and risk review, a baseline to measure against, and a prioritized build or no-build recommendation.',
        firstMilestone:
            'Agree on the decision to make, the baseline, and what would rule out a build.',
    },
    sprint: {
        name: 'Build sprint',
        duration: '2–6 weeks',
        scope: 'For teams with one defined workflow or feature and someone ready to own it after launch.',
        deliverables:
            'A working integration, acceptance tests, and a handoff with a runbook and rollback plan.',
        firstMilestone:
            'Test one end-to-end path using representative inputs and agree on the acceptance threshold before rollout.',
    },
    embedded: {
        name: 'Embedded engineering',
        duration: '6–12+ weeks',
        scope: 'For teams that need hands-on engineering through a staged rollout and iteration in production.',
        deliverables:
            'Incremental releases, evaluation and monitoring, and a documented transition to your team.',
        firstMilestone:
            'Name the release owner, choose a pilot group, and agree on the quality, latency, and cost limits that can stop a rollout.',
    },
};

function recommendEngagement(
    outcomeDefined: boolean,
    multipleSystems: boolean,
    needsRolloutSupport: boolean
): { tier: keyof typeof tiers; reason: string } {
    if (!outcomeDefined)
        return {
            tier: 'advisory',
            reason: 'Define a measurable outcome before committing to an implementation.',
        };
    if (needsRolloutSupport)
        return {
            tier: 'embedded',
            reason: 'Staged rollout and ongoing iteration need continuity beyond a single build.',
        };
    if (multipleSystems)
        return {
            tier: 'advisory',
            reason: 'Map the integration boundaries, dependencies, and owners before committing to a fixed build scope.',
        };
    return {
        tier: 'sprint',
        reason: 'One bounded workflow with a clear handoff is a good fit for a focused build.',
    };
}

export default function ConsultingEngagements() {
    const [outcomeDefined, setOutcomeDefined] = useState(false);
    const [multipleSystems, setMultipleSystems] = useState(false);
    const [needsRolloutSupport, setNeedsRolloutSupport] = useState(false);
    const { tier, reason } = recommendEngagement(
        outcomeDefined,
        multipleSystems,
        needsRolloutSupport
    );
    const recommendation = tiers[tier];

    return (
        <>
            <section
                id="engagements"
                aria-labelledby="engagements-heading"
                className={styles.section}
            >
                <header className={styles.heading}>
                    <p className="eyebrow">Engagements</p>
                    <h2 id="engagements-heading">
                        Three ways to work together
                    </h2>
                    <p>
                        Typical timelines depend on access, review cycles, and
                        the systems involved.
                    </p>
                </header>
                <div className={styles.tiers}>
                    {Object.entries(tiers).map(([id, engagement]) => (
                        <article
                            key={id}
                            id={id}
                            aria-labelledby={`${id}-heading`}
                            className={styles.tier}
                        >
                            <p className={styles.duration}>
                                {engagement.duration}
                            </p>
                            <h3 id={`${id}-heading`}>{engagement.name}</h3>
                            <p>{engagement.scope}</p>
                            <dl className={styles.deliverables}>
                                <dt>What you get</dt>
                                <dd>{engagement.deliverables}</dd>
                            </dl>
                        </article>
                    ))}
                </div>
            </section>
            <section
                id="scope-planner"
                aria-labelledby="scope-heading"
                className={styles.section}
                tabIndex={-1}
            >
                <header className={styles.heading}>
                    <p className="eyebrow">Scope planner</p>
                    <h2 id="scope-heading">Find your starting point</h2>
                    <p>
                        Compare engagement options based on what you know today.
                        This is a planning recommendation, not a quote.
                    </p>
                </header>
                <div className={styles.planner}>
                    <div className={styles.inputs}>
                        <label>
                            How defined is the outcome?
                            <select
                                value={outcomeDefined ? 'defined' : 'exploring'}
                                onChange={(event) =>
                                    setOutcomeDefined(
                                        event.target.value === 'defined'
                                    )
                                }
                            >
                                <option value="exploring">
                                    Still choosing what to improve
                                </option>
                                <option value="defined">
                                    We know what success looks like
                                </option>
                            </select>
                        </label>
                        <label>
                            What needs to change?
                            <select
                                value={multipleSystems ? 'multiple' : 'one'}
                                onChange={(event) =>
                                    setMultipleSystems(
                                        event.target.value === 'multiple'
                                    )
                                }
                            >
                                <option value="one">
                                    One bounded workflow
                                </option>
                                <option value="multiple">
                                    Multiple systems or teams
                                </option>
                            </select>
                        </label>
                        <label>
                            What happens after the build?
                            <select
                                value={
                                    needsRolloutSupport ? 'rollout' : 'handoff'
                                }
                                onChange={(event) =>
                                    setNeedsRolloutSupport(
                                        event.target.value === 'rollout'
                                    )
                                }
                            >
                                <option value="handoff">
                                    Our team can take ownership
                                </option>
                                <option value="rollout">
                                    We need rollout and iteration support
                                </option>
                            </select>
                        </label>
                    </div>
                    <div className={styles.result}>
                        <h3>Recommended engagement</h3>
                        <div role="status" aria-atomic="true">
                            <p className={styles.recommendation}>
                                {recommendation.name}
                            </p>
                            <p className={styles.duration}>
                                {recommendation.duration}
                            </p>
                            <p className={styles.reason}>{reason}</p>
                            <dl className={styles.milestone}>
                                <dt>First milestone</dt>
                                <dd>{recommendation.firstMilestone}</dd>
                            </dl>
                        </div>
                        <TextLink href="/contact">Discuss this scope</TextLink>
                    </div>
                </div>
                <div className={styles.roi}>
                    <p>
                        Automating recurring work? Compare the value of time
                        saved with the cost to build and operate it.
                    </p>
                    <TextLink href="/workflow-automation-roi-calculator">
                        Estimate workflow automation ROI
                    </TextLink>
                </div>
            </section>
        </>
    );
}
