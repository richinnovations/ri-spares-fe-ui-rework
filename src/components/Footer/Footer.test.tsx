import { render, screen } from '@testing-library/react';
import Footer from './Footer';
import { MantineProvider } from '@mantine/core';
import { UI_TEXT } from '@/features/shared/config/textConstants';

// Mock next/link
jest.mock('next/link', () => {
    const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => (
        <a href={href}>{children}</a>
    );
    MockLink.displayName = 'MockNextLink';
    return MockLink;
});

describe('Footer', () => {
    it('renders the company name and tagline', () => {
        render(
            <MantineProvider>
                <Footer />
            </MantineProvider>
        );

        expect(screen.getByText(UI_TEXT.footer.company)).toBeInTheDocument();
        expect(screen.getByText(UI_TEXT.footer.tagline)).toBeInTheDocument();
    });

    it('renders all footer sections and their links', () => {
        render(
            <MantineProvider>
                <Footer />
            </MantineProvider>
        );

        UI_TEXT.footer.sections.forEach(section => {
            expect(screen.getByText(section.title)).toBeInTheDocument();
            section.links.forEach(link => {
                const linkElements = screen.getAllByText(link.label);
                expect(linkElements.length).toBeGreaterThanOrEqual(1);
                expect(linkElements[0].closest('a')).toHaveAttribute('href', link.href);
            });
        });
    });

    it('renders the copyright text', () => {
        render(
            <MantineProvider>
                <Footer />
            </MantineProvider>
        );

        expect(screen.getByText(UI_TEXT.footer.copyright)).toBeInTheDocument();
    });

    it('renders social media icons/links', () => {
        const { container } = render(
            <MantineProvider>
                <Footer />
            </MantineProvider>
        );

        // Check for social links (they use href="#")
        const socialLinks = container.querySelectorAll('a[href="#"]');
        // Based on Footer.tsx, there are 4 social icons and some legal links also use href="#"
        // Facebook, Twitter, Instagram, Linkedin = 4
        // Plus 3 legal links at the bottom = 3
        // Total = 7
        expect(socialLinks.length).toBeGreaterThanOrEqual(4);
    });
});
