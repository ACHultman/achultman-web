import Link from 'next/link';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { PropsWithChildren } from 'react';
import { NextSeo } from 'next-seo';
import HorizonMotif from './HorizonMotif';
import { getBaseUrl } from '../utils/baseUrl';

export function PageSeo({
    title,
    description,
    path,
}: {
    title: string;
    description: string;
    path: string;
}) {
    const baseUrl = getBaseUrl();
    return (
        <NextSeo
            title={title}
            description={description}
            canonical={`${baseUrl}${path}`}
            openGraph={{
                title: `${title} | Adam Hultman`,
                description,
                url: `${baseUrl}${path}`,
                images: [
                    {
                        url: `${baseUrl}/api/og?title=${encodeURIComponent(title)}`,
                        width: 1200,
                        height: 630,
                        alt: `${title} | Adam Hultman`,
                    },
                ],
            }}
        />
    );
}

export function TextLink({
    href,
    children,
    className = '',
    prefetch = false,
}: PropsWithChildren<{
    href: string;
    className?: string;
    prefetch?: boolean;
}>) {
    const external = href.startsWith('https:') || href.startsWith('mailto:');
    const Icon = external ? FiArrowUpRight : FiArrowRight;
    return (
        <Link
            href={href}
            prefetch={prefetch}
            className={`text-link ${className}`}
            {...(href.startsWith('https:')
                ? { target: '_blank', rel: 'noreferrer' }
                : {})}
        >
            <span>{children}</span>
            <Icon aria-hidden="true" />
        </Link>
    );
}

export function EditorialMasthead({
    className = 'page-intro',
    children,
}: PropsWithChildren<{ className?: string }>) {
    return (
        <header className={`editorial-masthead ${className}`}>
            <div className="masthead-copy">{children}</div>
            <HorizonMotif />
        </header>
    );
}

export function PageIntro({
    label,
    title,
    children,
}: PropsWithChildren<{ label: string; title: string }>) {
    return (
        <EditorialMasthead>
            <p className="eyebrow">{label}</p>
            <h1>{title}</h1>
            {children && <p className="intro-copy">{children}</p>}
        </EditorialMasthead>
    );
}

export function ToolIntro({
    label,
    title,
    children,
}: PropsWithChildren<{ label: string; title: string }>) {
    return (
        <EditorialMasthead className="page-intro tool-intro">
            <div className="tool-intro-meta">
                <Link href="/tools" className="article-back" prefetch={false}>
                    <FiArrowLeft aria-hidden="true" /> Back to tools
                </Link>
                <p className="eyebrow">{label}</p>
            </div>
            <h1>{title}</h1>
            {children && <p className="intro-copy">{children}</p>}
        </EditorialMasthead>
    );
}

export function ContactClose() {
    return (
        <section id="contact" className="contact-close page-container">
            <div>
                <h2>Tell me what you’re working on.</h2>
                <p>
                    A role, a project, or a question you’re still untangling. A
                    few lines are enough to get us started.
                </p>
            </div>
            <div className="contact-close-actions">
                <TextLink href="/contact">Write me a note</TextLink>
            </div>
        </section>
    );
}

export function LedgerIndex({ children }: PropsWithChildren) {
    return <span className="ledger-index">{children}</span>;
}
