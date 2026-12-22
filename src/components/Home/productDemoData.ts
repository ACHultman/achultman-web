export const properties = [
    {
        name: 'Harbour Court · Unit 302',
        costs: [1960, 475, 220],
        finding: 'Roof replacement under review',
        source: 'Strata council minutes, item 4',
        evidence: 'Council requested two quotes for roof replacement.',
        question: 'Ask whether the repair has been budgeted.',
    },
    {
        name: 'Cedar House · Unit 104',
        costs: [1725, 380, 190],
        finding: 'Parking allocation is unclear',
        source: 'Sample listing, parking section',
        evidence: 'One stall is listed; assignment is to be verified.',
        question: 'Ask for the parking allocation in writing.',
    },
] as const;

export function monthlyCarryingCost(costs: readonly number[]) {
    return costs.reduce((total, cost) => total + cost, 0);
}

export const clipPrompts = [
    {
        scene: 'coast',
        name: 'Coastal dusk',
        prompt: 'Drift over a quiet coast at dusk.',
    },
    {
        scene: 'city',
        name: 'Midnight skyline',
        prompt: 'Push in on a city after dark.',
    },
] as const;

export const calibrationProfiles = [
    { name: 'Studio headphones', referenceSpl: 80 },
    { name: 'In-ear monitors', referenceSpl: 90 },
] as const;

export function demoExposure(referenceSpl: number, gain: number) {
    const estimatedSpl = referenceSpl + gain;
    const durationHours = 0.5;
    const referenceHours = 8 * 2 ** ((85 - estimatedSpl) / 3);
    return {
        estimatedSpl,
        dosePercent: (durationHours / referenceHours) * 100,
    };
}
