import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FiArrowUpRight, FiMenu, FiX, FiMoon, FiSun } from 'react-icons/fi';
import { useSiteColorMode } from '../../hooks/useSiteColorMode';
import { captureLeadIntent } from '../../lib/analytics';
import { LogoMark } from '../Logo';

const links = [
    { name: 'Work', href: '/work' },
    { name: 'Consulting', href: '/consulting' },
    { name: 'Writing', href: '/blog' },
    { name: 'Guides', href: '/guides' },
    { name: 'Tools', href: '/tools' },
    { name: 'About', href: '/about' },
];

export default function Navbar() {
    const { pathname, events } = useRouter();
    const { colorMode, toggleColorMode } = useSiteColorMode();
    const [open, setOpen] = useState(false);
    const toggle = useRef<HTMLButtonElement>(null);
    const menu = useRef<HTMLElement>(null);
    const header = useRef<HTMLElement>(null);

    useEffect(() => {
        const close = () => setOpen(false);
        events.on('routeChangeStart', close);
        return () => events.off('routeChangeStart', close);
    }, [events]);
    useEffect(() => {
        if (!open) return;
        menu.current
            ?.querySelector<HTMLAnchorElement>('a')
            ?.focus({ preventScroll: true });
        const escape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
                toggle.current?.focus();
            }
        };
        const outside = (event: PointerEvent) => {
            if (!header.current?.contains(event.target as Node)) setOpen(false);
        };
        const desktop = window.matchMedia('(min-width: 901px)');
        const closeOnDesktop = () => {
            if (desktop.matches) setOpen(false);
        };
        document.addEventListener('keydown', escape);
        document.addEventListener('pointerdown', outside);
        desktop.addEventListener('change', closeOnDesktop);
        return () => {
            document.removeEventListener('keydown', escape);
            document.removeEventListener('pointerdown', outside);
            desktop.removeEventListener('change', closeOnDesktop);
        };
    }, [open]);

    const navLinks = (mobile: boolean) => (
        <>
            {links.map(({ name, href }) => (
                <Link
                    key={href}
                    href={href}
                    prefetch={false}
                    aria-current={
                        pathname === href || pathname.startsWith(`${href}/`)
                            ? 'page'
                            : undefined
                    }
                    onClick={() => setOpen(false)}
                >
                    {name}
                    {mobile && <FiArrowUpRight aria-hidden="true" />}
                </Link>
            ))}
            <Link
                href="/contact"
                prefetch={false}
                className="nav-contact"
                aria-current={pathname === '/contact' ? 'page' : undefined}
                onClick={() => {
                    captureLeadIntent(
                        mobile ? 'navbar_mobile' : 'navbar_desktop'
                    );
                    setOpen(false);
                }}
            >
                Get in touch
                {mobile && <FiArrowUpRight aria-hidden="true" />}
            </Link>
        </>
    );

    return (
        <header ref={header} className="site-header">
            <div className="page-container header-inner">
                <Link
                    href="/"
                    prefetch={false}
                    className={`wordmark${pathname === '/' ? ' wordmark--quiet' : ''}`}
                    aria-label="Adam Hultman home"
                >
                    <LogoMark />
                    <span className="wordmark-text">
                        Adam Hultman
                        <span className="wordmark-caption">Vancouver, BC</span>
                    </span>
                </Link>
                <nav className="desktop-nav" aria-label="Main navigation">
                    {navLinks(false)}
                </nav>
                <button
                    ref={toggle}
                    className="menu-toggle"
                    type="button"
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                    aria-controls="mobile-navigation"
                    onClick={() => setOpen(!open)}
                >
                    {open ? 'Close' : 'Menu'}{' '}
                    {open ? (
                        <FiX aria-hidden="true" />
                    ) : (
                        <FiMenu aria-hidden="true" />
                    )}
                </button>
            </div>
            {open && (
                <nav
                    ref={menu}
                    id="mobile-navigation"
                    className="mobile-nav page-container"
                    aria-label="Main navigation"
                    onBlur={(event) => {
                        if (
                            event.relatedTarget &&
                            !event.currentTarget.contains(
                                event.relatedTarget as Node
                            ) &&
                            event.relatedTarget !== toggle.current
                        )
                            setOpen(false);
                    }}
                >
                    {navLinks(true)}
                    <button
                        type="button"
                        className="theme-toggle nav-appearance"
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
                </nav>
            )}
        </header>
    );
}
