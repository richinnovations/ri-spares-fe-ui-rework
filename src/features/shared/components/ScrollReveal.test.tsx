import { render, screen, act } from '@testing-library/react';
import { ScrollReveal } from './ScrollReveal';
import { MantineProvider } from '@mantine/core';

// jsdom has no IntersectionObserver — install a controllable stand-in whose
// callback each test can drive with hand-built entries.
let emitEntry: (entry: Partial<IntersectionObserverEntry>) => void;

beforeEach(() => {
    window.IntersectionObserver = jest.fn((callback: IntersectionObserverCallback) => {
        const observer = {
            observe: jest.fn(),
            unobserve: jest.fn(),
            disconnect: jest.fn(),
            takeRecords: jest.fn(() => []),
            root: null,
            rootMargin: '0px',
            thresholds: [0.2],
        } as IntersectionObserver;
        emitEntry = (entry) =>
            act(() => callback([entry as IntersectionObserverEntry], observer));
        return observer;
    }) as unknown as typeof IntersectionObserver;
});

describe('ScrollReveal', () => {
    it('renders children', () => {
        render(
            <MantineProvider>
                <ScrollReveal>
                    <div data-testid="child">Test Content</div>
                </ScrollReveal>
            </MantineProvider>
        );

        expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    it('starts invisible and transforms upward by default', () => {
        render(
            <MantineProvider>
                <ScrollReveal data-testid="scroll-reveal">
                    <div>Test Content</div>
                </ScrollReveal>
            </MantineProvider>
        );

        const el = screen.getByTestId('scroll-reveal');
        expect(el).toHaveStyle('opacity: 0');
        expect(el).toHaveStyle('transform: translateY(30px)');
    });

    it('becomes visible when intersecting', () => {
        render(
            <MantineProvider>
                <ScrollReveal data-testid="scroll-reveal-visible">
                    <div>Visible Content</div>
                </ScrollReveal>
            </MantineProvider>
        );

        emitEntry({
            isIntersecting: true,
            boundingClientRect: { top: 100, bottom: 560 } as DOMRectReadOnly,
            rootBounds: { height: 700 } as DOMRectReadOnly,
        });

        const el = screen.getByTestId('scroll-reveal-visible');
        expect(el).toHaveStyle('opacity: 1');
        expect(el).toHaveStyle('transform: translate(0, 0)');
    });

    it('reveals content already partially inside the viewport even below the intersection threshold', () => {
        // Regression: at ~700px-tall viewports the CategoryBar heading sits inside the first
        // screen but under the 20% threshold, so it stayed invisible on load and then popped
        // into the hero area after a scroll round-trip.
        render(
            <MantineProvider>
                <ScrollReveal data-testid="scroll-reveal-partial">
                    <div>Partially Visible Content</div>
                </ScrollReveal>
            </MantineProvider>
        );

        emitEntry({
            isIntersecting: false,
            boundingClientRect: { top: 680, bottom: 1140 } as DOMRectReadOnly,
            rootBounds: { height: 700 } as DOMRectReadOnly,
        });

        const el = screen.getByTestId('scroll-reveal-partial');
        expect(el).toHaveStyle('opacity: 1');
        expect(el).toHaveStyle('transform: translate(0, 0)');
    });

    it('stays hidden while fully below the viewport', () => {
        render(
            <MantineProvider>
                <ScrollReveal data-testid="scroll-reveal-below">
                    <div>Below Fold Content</div>
                </ScrollReveal>
            </MantineProvider>
        );

        emitEntry({
            isIntersecting: false,
            boundingClientRect: { top: 900, bottom: 1360 } as DOMRectReadOnly,
            rootBounds: { height: 700 } as DOMRectReadOnly,
        });

        const el = screen.getByTestId('scroll-reveal-below');
        expect(el).toHaveStyle('opacity: 0');
    });

    it('drops transform and will-change after the reveal transition settles', () => {
        // Regression: a lingering transform kept each revealed section a stacking
        // context, so dropdowns opened in one section painted underneath the next.
        jest.useFakeTimers();
        try {
            render(
                <MantineProvider>
                    <ScrollReveal delay={100} duration={600} data-testid="scroll-reveal-settled">
                        <div>Settled Content</div>
                    </ScrollReveal>
                </MantineProvider>
            );

            emitEntry({
                isIntersecting: true,
                boundingClientRect: { top: 100, bottom: 560 } as DOMRectReadOnly,
                rootBounds: { height: 700 } as DOMRectReadOnly,
            });

            const el = screen.getByTestId('scroll-reveal-settled');
            expect(el).toHaveStyle('transform: translate(0, 0)');

            act(() => {
                jest.advanceTimersByTime(700);
            });

            expect(el.style.transform).toBe('');
            expect(el.style.willChange).toBe('');
        } finally {
            jest.useRealTimers();
        }
    });

    it('applies custom transition directions', () => {
        render(
            <MantineProvider>
                <ScrollReveal direction="left" data-testid="scroll-reveal-left">
                    <div>Left Content</div>
                </ScrollReveal>
            </MantineProvider>
        );

        const el = screen.getByTestId('scroll-reveal-left');
        expect(el).toHaveStyle('transform: translateX(30px)');
    });
});
