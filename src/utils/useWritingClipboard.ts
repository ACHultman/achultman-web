import { useEffect, useRef, useState } from 'react';

export function useWritingClipboard(text: string) {
    const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    async function copy() {
        clearTimeout(timer.current);
        try {
            await navigator.clipboard.writeText(text);
            setStatus('copied');
        } catch {
            setStatus('error');
        }
        timer.current = setTimeout(() => setStatus('idle'), 3000);
    }

    return { copy, status };
}
