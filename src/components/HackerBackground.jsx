import React, { useEffect, useState } from 'react';

const HackerBackground = () => {
    const [spans, setSpans] = useState([]);

    useEffect(() => {
        // Calculate how many spans we need to fill the screen roughly
        // The original CSS used roughly 120-200 spans. 
        // We can just generate a fixed number or calculate based on window size.
        // Let's use a reasonable fixed number to cover most screens without lag.
        const count = 150;
        setSpans(Array.from({ length: count }));
    }, []);

    return (
        <div className="fixed inset-0 overflow-hidden flex flex-wrap justify-center items-center gap-[2px] z-0 pointer-events-none">
            {/* The background gradient animation */}
            <div className="absolute inset-0 w-full h-full bg-linear-to-b from-black via-neon-green to-black hacker-bg-animate opacity-50 z-[-1]"></div>

            {/* The grid blocks */}
            {spans.map((_, i) => (
                <span
                    key={i}
                    className="relative block w-[calc(6.25vw-2px)] h-[calc(6.25vw-2px)] bg-[#181818] z-[2] transition-all duration-[1500ms] hover:bg-neon-green hover:duration-0 hover:z-[3] pointer-events-auto"
                ></span>
            ))}
        </div>
    );
};

export default HackerBackground;
