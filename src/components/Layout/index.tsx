import { Geist } from 'next/font/google';
import { PropsWithChildren } from 'react';
import { editorialFont } from '../../styles/editorialFont';
import Footer from './Footer';
import Navbar from './Navbar';

const geist = Geist({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-body',
});

export default function Layout({ children }: PropsWithChildren) {
    return (
        <div
            className={`site-shell ${geist.variable} ${editorialFont.variable}`}
        >
            <a className="skip-link" href="#main">
                Skip to content
            </a>
            <Navbar />
            <main id="main" tabIndex={-1}>
                {children}
            </main>
            <Footer />
        </div>
    );
}
