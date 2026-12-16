'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, BoxProps } from '@mantine/core';

interface ScrollRevealProps extends BoxProps {
    children: React.ReactNode;
    direction?: 'up' | 'down' | 'left' | 'right';
    delay?: number;
    duration?: number;
    threshold?: number;
}

export function ScrollReveal({
    children,
    direction = 'up',
    delay = 0,
    duration = 600,
    threshold = 0.2,
    style,
    ...others
}: ScrollRevealProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);
    // Once the reveal transition has finished, all animation styles are dropped.
    // transform/will-change keep the wrapper a stacking context, which would make
    // later sibling sections paint over dropdowns/popovers opened inside this one.
    const [isSettled, setIsSettled] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                // Reveal on the threshold crossing, but also when the element already occupies
                // part of the screen below the threshold — on short viewports it would otherwise
                // sit invisible until a scroll round-trip, then pop in over the section above it.
                const rect = entry.boundingClientRect;
                const viewportHeight = entry.rootBounds?.height ?? window.innerHeight;
                if (entry.isIntersecting || (rect.top < viewportHeight && rect.bottom > 0)) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [threshold]);

    useEffect(() => {
        if (!isVisible) return;
        const timer = setTimeout(() => setIsSettled(true), delay + duration);
        return () => clearTimeout(timer);
    }, [isVisible, delay, duration]);

    const getTransform = () => {
        if (isVisible) return 'translate(0, 0)';
        switch (direction) {
            case 'up': return 'translateY(30px)';
            case 'down': return 'translateY(-30px)';
            case 'left': return 'translateX(30px)';
            case 'right': return 'translateX(-30px)';
            default: return 'translateY(30px)';
        }
    };

    return (
        <Box
            ref={ref}
            style={{
                ...style,
                ...(isSettled
                    ? {}
                    : {
                          opacity: isVisible ? 1 : 0,
                          transform: getTransform(),
                          transition: `opacity ${duration}ms ease-out, transform ${duration}ms ease-out`,
                          transitionDelay: `${delay}ms`,
                          willChange: 'opacity, transform',
                      }),
            }}
            {...others}
        >
            {children}
        </Box>
    );
}
