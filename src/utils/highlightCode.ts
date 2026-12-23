import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-diff';

// React owns the markup; Prism must not mutate the document during hydration.
Prism.manual = true;

export function highlightCode(text: string, language: string): string | null {
    const key = language.trim().toLowerCase();
    const grammar = Object.hasOwn(Prism.languages, key)
        ? Prism.languages[key]
        : undefined;
    // Unknown Notion languages remain readable plain text.
    return grammar && typeof grammar === 'object'
        ? Prism.highlight(text, grammar, key)
        : null;
}

const languageLabels = new Map([
    ['typescript', 'TypeScript'],
    ['tsx', 'TSX'],
    ['javascript', 'JavaScript'],
    ['jsx', 'JSX'],
    ['bash', 'Bash'],
    ['shell', 'Shell'],
    ['json', 'JSON'],
    ['python', 'Python'],
    ['sql', 'SQL'],
    ['yaml', 'YAML'],
    ['css', 'CSS'],
    ['html', 'HTML'],
    ['diff', 'Diff'],
    ['plain text', 'Plain text'],
]);

export function codeLanguageLabel(language: string): string {
    const label = language.trim();
    return (
        languageLabels.get(label.toLowerCase()) ??
        (label ? label.charAt(0).toUpperCase() + label.slice(1) : 'Code')
    );
}
