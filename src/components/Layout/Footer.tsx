import Link from 'next/link';
import { useSiteColorMode } from '../../hooks/useSiteColorMode';
import { FiMoon, FiSun } from 'react-icons/fi';
import { useEffect, useState } from 'react';
import InkRule from '../InkRule';

const vancouverClock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Vancouver',
    hour: 'numeric',
    minute: '2-digit',
});

export default function Footer() {
    const { colorMode, toggleColorMode } = useSiteColorMode();
    const [localTime, setLocalTime] = useState<Date | null>(null);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        const update = () => {
            const now = new Date();
            setLocalTime(now);
            timer = setTimeout(update, 60_000 - (now.getTime() % 60_000));
        };
        update();
        return () => clearTimeout(timer);
    }, []);

    return (
        <footer className="site-footer page-container">
            <InkRule />
            <nav className="footer-links" aria-label="More on this site">
                <Link href="/consulting" prefetch={false}>
                    Consulting
                </Link>
                <Link href="/resume" prefetch={false}>
                    Résumé
                </Link>
                <Link href="/tools" prefetch={false}>
                    Tools
                </Link>
                <Link href="/mcp" prefetch={false}>
                    MCP
                </Link>
                <Link href="/contact" prefetch={false}>
                    Contact
                </Link>
                <Link href="/privacy" prefetch={false}>
                    Privacy
                </Link>
            </nav>
            <nav className="footer-links" aria-label="Profiles">
                <a
                    href="https://github.com/ACHultman"
                    target="_blank"
                    rel="noreferrer"
                >
                    GitHub ↗
                </a>
                <a
                    href="https://www.linkedin.com/in/adam-hultman/"
                    target="_blank"
                    rel="noreferrer"
                >
                    LinkedIn ↗
                </a>
            </nav>
            <button
                type="button"
                className="theme-toggle"
                onClick={toggleColorMode}
                aria-label={`Switch to ${colorMode === 'dark' ? 'light' : 'dark'} appearance`}
            >
                {colorMode === 'dark' ? (
                    <FiSun aria-hidden="true" />
                ) : (
                    <FiMoon aria-hidden="true" />
                )}
                {colorMode === 'dark' ? 'Light' : 'Dark'} appearance
            </button>
            <p className="footer-colophon">
                Built by hand in Vancouver. Mostly.
                {localTime && (
                    <>
                        {' · '}
                        <time dateTime={localTime.toISOString()}>
                            {vancouverClock.format(localTime)} PT
                        </time>
                    </>
                )}
            </p>
        </footer>
    );
}
