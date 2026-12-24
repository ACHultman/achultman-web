const contours = Array.from({ length: 14 }, (_, index) => {
    const rise = index * 5.5;
    return [
        `M 2 ${105 + index * 2}`,
        `C 61 ${103 + index * 2} 78 ${94 + index * 2} 119 ${104 + index * 2}`,
        `S 171 ${89 + index * 3} 207 ${51 + rise}`,
        `S 251 ${57 + rise} 280 ${63 + rise}`,
        `S 307 ${12 + rise} 347 ${31 + rise}`,
        `S 379 ${58 + rise} 421 ${37 + rise}`,
    ].join(' ');
});

export default function HorizonMotif() {
    return (
        <svg
            className="horizon-motif"
            viewBox="0 0 424 138"
            aria-hidden="true"
            focusable="false"
        >
            <circle cx="276" cy="28" r="15" fill="var(--art-sun)" />
            <g fill="none" stroke="var(--art-ink)" strokeWidth="0.85">
                {contours.map((contour, index) => (
                    <path
                        key={contour}
                        d={contour}
                        opacity={0.48 - index * 0.028}
                    />
                ))}
            </g>
        </svg>
    );
}
