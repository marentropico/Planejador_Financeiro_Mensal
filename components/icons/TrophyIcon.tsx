import React from 'react';

export const TrophyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9a9.75 9.75 0 011.05-4.303A5.965 5.965 0 017.5 10.5V6a4.5 4.5 0 019 0v4.5a5.965 5.965 0 01-1.05 4.303A9.75 9.75 0 0116.5 18.75z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21V18.75m0 0H9.75m2.25 0h2.25M3.75 12h16.5" />
    </svg>
);