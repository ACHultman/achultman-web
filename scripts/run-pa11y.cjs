const pa11y = require('pa11y');
const { defaults, urls } = require('../.pa11yci.js');

async function run() {
    for (const url of urls) {
        const { issues } = await pa11y(url, defaults);
        const errors = issues.filter((issue) => issue.type === 'error');
        process.stdout.write(`${url}: ${errors.length} accessibility errors\n`);
        for (const error of errors) {
            console.error(
                `${error.code}: ${error.message} (${error.selector})`
            );
        }
        if (errors.length > 0) process.exitCode = 2;
    }
}

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
