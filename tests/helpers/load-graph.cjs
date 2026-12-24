const { readFileSync, existsSync, statSync } = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// Loads a TypeScript module and its relative imports as one graph, in this
// realm, so real packages (the MCP SDK, zod) see ordinary objects and errors.
// Each call builds a fresh graph: module-level caches never leak across tests.
module.exports = function loadGraph(entry, mocks = {}, env = {}) {
    const cache = new Map();
    const processShim = { env: { NODE_ENV: 'production', ...env } };
    function load(file) {
        if (cache.has(file)) return cache.get(file).exports;
        const mod = { exports: {} };
        cache.set(file, mod);
        const source = ts.transpileModule(readFileSync(file, 'utf8'), {
            compilerOptions: {
                module: ts.ModuleKind.CommonJS,
                target: ts.ScriptTarget.ES2022,
                esModuleInterop: true,
                jsx: ts.JsxEmit.ReactJSX,
            },
            fileName: file,
        }).outputText;
        const localRequire = (name) => {
            if (name in mocks) return mocks[name];
            // tsconfig's baseUrl lets source files import from "src/...".
            const base = name.startsWith('.')
                ? path.resolve(path.dirname(file), name)
                : name.startsWith('src/')
                  ? path.resolve(name)
                  : undefined;
            if (!base) return require(name);
            const resolved = [
                base,
                base + '.ts',
                base + '.tsx',
                base + '/index.ts',
                base + '/index.tsx',
            ].find((f) => existsSync(f) && !statSync(f).isDirectory());
            if (!resolved)
                throw new Error(`Cannot resolve ${name} from ${file}`);
            return /\.tsx?$/.test(resolved)
                ? load(resolved)
                : require(resolved);
        };
        new Function('module', 'exports', 'require', 'process', source)(
            mod,
            mod.exports,
            localRequire,
            processShim
        );
        return mod.exports;
    }
    return load(path.resolve(entry));
};
