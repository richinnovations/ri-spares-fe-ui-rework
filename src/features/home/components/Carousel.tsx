'use client';
import { useState } from 'react';
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { UI_TEXT } from '@/features/shared/config/textConstants';

export default function Carousel() {
    const [activeIndex, setActiveIndex] = useState(2); // Start at center
    const items = UI_TEXT.carousel.items;

    const nextSlide = () => {
        setActiveIndex((prev) => (prev + 1) % items.length);
    };

    const prevSlide = () => {
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    };

    // Helper to get relative item index
    const getItemAt = (offset: number) => {
        const idx = (activeIndex + offset + items.length) % items.length;
        return items[idx];
    };

    return (
        <div className="carousel-section">
            <h3>{UI_TEXT.carousel.title}</h3>

            <div className="carousel-container">
                <button className="nav-btn prev" onClick={prevSlide}><FaChevronLeft /></button>

                <div className="carousel-items">
                    {/* Wireframe shows exactly 5 visual slots: -2, -1, 0, +1, +2 */}
                    {Array.from({ length: 5 }).map((_, idx) => {
                        const offset = idx - 2; // -2, -1, 0, 1, 2
                        const item = getItemAt(offset);
                        const isActive = offset === 0;

                        return (
                            <div key={idx} className={`carousel-item ${isActive ? 'large active' : 'small'}`}>
                                {isActive ? (
                                    <>
                                        <h4>{item.title}</h4>
                                        <div className="img-placeholder icon-large">
                                            <span className="icon">🖼️</span>
                                        </div>
                                        <div className="text-bar"></div>
                                    </>
                                ) : (
                                    <>
                                        <h4>{item.title}</h4>
                                        <div className="img-placeholder">
                                            <span className="icon">○</span>
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>

                <button className="nav-btn next" onClick={nextSlide}><FaChevronRight /></button>
            </div>
        </div>
    );
}
