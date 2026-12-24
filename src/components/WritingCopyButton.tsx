import { FiCheck, FiCopy } from 'react-icons/fi';
import { useWritingClipboard } from '../utils/useWritingClipboard';
import styles from './Writing.module.css';

export default function WritingCopyButton({
    text,
    label,
    idle,
    error,
}: {
    text: string;
    label: string;
    idle: string;
    error: string;
}) {
    const { copy, status } = useWritingClipboard(text);

    return (
        <button
            type="button"
            className={styles.copyButton}
            onClick={copy}
            aria-label={label}
        >
            {status === 'copied' ? (
                <FiCheck aria-hidden="true" />
            ) : (
                <FiCopy aria-hidden="true" />
            )}
            <span aria-live="polite">
                {status === 'copied'
                    ? 'Copied'
                    : status === 'error'
                      ? error
                      : idle}
            </span>
        </button>
    );
}
