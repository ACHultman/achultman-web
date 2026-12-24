import { useMemo } from 'react';
import { codeLanguageLabel, highlightCode } from '../../utils/highlightCode';
import WritingCopyButton from '../WritingCopyButton';
import styles from '../Writing.module.css';

function BlockCode({ text, language }: { text: string; language: string }) {
    const highlighted = useMemo(
        () => highlightCode(text, language),
        [text, language]
    );

    const label = codeLanguageLabel(language);
    const lines = text
        .replace(/(?:\r\n|\r|\n)$/, '')
        .split(/\r\n|\r|\n/).length;

    return (
        <div className="code-block">
            <div className="code-toolbar">
                <span className={styles.codeMeta}>
                    <span className={styles.codeLanguage}>{label}</span>
                    {lines > 1 && <span>{lines} lines</span>}
                </span>
                <WritingCopyButton
                    text={text}
                    label="Copy code"
                    idle="Copy"
                    error="Select code to copy"
                />
            </div>
            <pre tabIndex={0} aria-label={`${label} code`}>
                {highlighted ? (
                    // Prism escapes source text before emitting token spans.
                    <code dangerouslySetInnerHTML={{ __html: highlighted }} />
                ) : (
                    <code>{text}</code>
                )}
            </pre>
        </div>
    );
}

export default BlockCode;
