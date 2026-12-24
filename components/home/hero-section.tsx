
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Leaf,
} from "lucide-react";

const slides = [
    {
        tag: "FRESHNESS YOU CAN TRUST",
        title: "Fresh Groceries,",
        highlight: "Happy Living.",
        description:
            "Bring home farm-fresh fruits, vegetables, and everyday essentials. Quality groceries, delivered right to your doorstep.",
        image:
            "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1800&q=90",
        button: "Explore Products",
    },
    {
        tag: "GOOD FOOD, BETTER PRICES",
        title: "Shop Smart,",
        highlight: "Save More.",
        description:
            "Discover great deals on your daily essentials. Enjoy quality products at prices that make your budget happy.",
        image:
            "https://images.unsplash.com/photo-1543168256-418811576931?w=1800&q=90",
        button: "Discover Offers",
    },
    {
        tag: "DELIVERED WITH CARE",
        title: "Your Daily Needs,",
        highlight: "At Your Door.",
        description:
            "Skip the queues and save your time. Order your favorite groceries online and get them delivered with care.",
        image:
            "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1800&q=90",
        button: "Start Shopping",
    },
];

export default function HeroSection() {
    const [activeIndex, setActiveIndex] = useState(0);

    const nextSlide = () => {
        setActiveIndex((current) => (current + 1) % slides.length);
    };

    const previousSlide = () => {
        setActiveIndex(
            (current) => (current - 1 + slides.length) % slides.length,
        );
    };

    useEffect(() => {
        const interval = setInterval(nextSlide, 5500);
        return () => clearInterval(interval);
    }, []);

    return (
        <section className="bg-background px-3 pb-7 pt-4 sm:px-6 sm:pt-6 lg:px-10">
            <div className="mx-auto max-w-[1440px]">
                <div className="relative isolate min-h-[460px] overflow-hidden rounded-[22px] bg-[#183b28] shadow-xl shadow-green-950/10 sm:min-h-[500px] sm:rounded-[30px] lg:min-h-[570px]">

                    {/* Background images */}
                    {slides.map((slide, index) => (
                        <div
                            key={slide.tag}
                            className={`absolute inset-0 -z-10 transition-opacity duration-1000 ${activeIndex === index
                                    ? "opacity-100"
                                    : "opacity-0"
                                }`}
                            style={{
                                backgroundImage: `url("${slide.image}")`,
                                backgroundPosition: "center",
                                backgroundSize: "cover",
                            }}
                        />
                    ))}

                    {/* Image overlay */}
                    <div className="absolute inset-0 -z-10 bg-black/10" />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102b1c]/90 via-[#102b1c]/55 to-[#102b1c]/10" />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/50 via-transparent to-black/10" />

                    {/* Content */}
                    <div className="flex min-h-[460px] items-center px-5 pb-24 pt-10 sm:min-h-[500px] sm:px-10 sm:pb-24 sm:pt-12 lg:min-h-[570px] lg:px-16">
                        <div
                            key={activeIndex}
                            className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-3 duration-700"
                        >
                            {/* Tag */}
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/20 px-3 py-2 text-[9px] font-bold tracking-[0.12em] text-white backdrop-blur-md sm:mb-5 sm:px-3.5 sm:text-xs">
                                <Leaf size={14} />
                                {slides[activeIndex].tag}
                            </div>

                            {/* Heading */}
                            <h1 className="text-[32px] font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                                {slides[activeIndex].title}
                                <span className="mt-1 block text-[#b5f2c5]">
                                    {slides[activeIndex].highlight}
                                </span>
                            </h1>

                            {/* Description */}
                            <p className="mt-4 max-w-lg text-[13px] leading-6 text-white/95 sm:mt-5 sm:text-base sm:leading-8 lg:text-lg">
                                {slides[activeIndex].description}
                            </p>

                            {/* Button */}
                            <div className="mt-9 sm:mt-8">
                                <Link
                                    href="/shop"
                                    className="group inline-flex items-center gap-3 rounded-full bg-[#b5f2c5] px-5 py-3 text-[13px] font-bold text-[#153b27] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-white sm:px-7 sm:py-3.5 sm:text-sm"
                                >
                                    {slides[activeIndex].button}
                                    <ArrowRight
                                        size={17}
                                        className="transition-transform group-hover:translate-x-1"
                                    />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Slider controls */}
                    <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between sm:bottom-6 sm:left-10 sm:right-10">

                        {/* Dots */}
                        <div className="flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3 py-2.5 backdrop-blur-md">
                            {slides.map((slide, index) => (
                                <button
                                    key={slide.tag}
                                    type="button"
                                    aria-label={`Go to slide ${index + 1}`}
                                    onClick={() => setActiveIndex(index)}
                                    className={`h-2 rounded-full transition-all duration-300 ${activeIndex === index
                                            ? "w-7 bg-[#b5f2c5]"
                                            : "w-2 bg-white/70 hover:bg-white"
                                        }`}
                                />
                            ))}
                        </div>

                        {/* Arrows */}
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={previousSlide}
                                aria-label="Previous slide"
                                className="flex size-9 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-md transition hover:bg-white hover:text-[#153b27] sm:size-11"
                            >
                                <ChevronLeft size={19} />
                            </button>

                            <button
                                type="button"
                                onClick={nextSlide}
                                aria-label="Next slide"
                                className="flex size-9 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-md transition hover:bg-white hover:text-[#153b27] sm:size-11"
                            >
                                <ChevronRight size={19} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
