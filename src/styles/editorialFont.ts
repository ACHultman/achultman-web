import { Source_Serif_4 } from 'next/font/google';

// Shared display face, applied by the site layout.
export const editorialFont = Source_Serif_4({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-editorial',
    weight: ['400'],
    style: ['normal'],
});
