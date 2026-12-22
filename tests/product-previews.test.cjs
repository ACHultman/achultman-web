const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const load = require('./helpers/load.cjs');

const { properties, monthlyCarryingCost, demoExposure } = load(
    path.join(__dirname, '../src/components/Home/productDemoData.ts')
);

test('Tenurel totals the mortgage, strata fee, and tax of each sample property', () => {
    assert.equal(monthlyCarryingCost(properties[0].costs), 2655);
    assert.equal(monthlyCarryingCost(properties[1].costs), 2295);
});

test('Earbud applies gain to the calibration reference and doubles the illustrative dose every 3 dB', () => {
    const reference = demoExposure(90, -5);
    assert.equal(reference.estimatedSpl, 85);
    assert.equal(reference.dosePercent, 6.25);
    assert.equal(demoExposure(90, -2).dosePercent, 12.5);
    assert.equal(demoExposure(80, -5).estimatedSpl, 75);
});
