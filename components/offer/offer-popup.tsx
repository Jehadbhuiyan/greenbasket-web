
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Sparkles } from "lucide-react";
import { getActiveOffer, Offer } from "@/lib/api/offer.api";



interface OfferPopupProps {
    isCustomer: boolean;
}

export default function OfferPopup({
    isCustomer,
}: OfferPopupProps) {
    const [offer, setOffer] = useState<Offer | null>(null);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        let isMounted = true;

        if (!isCustomer) {
            setOffer(null);
            setIsOpen(false);
            return;
        }

        const fetchOffer = async () => {
            try {
                const response = await getActiveOffer();

                if (isMounted && response.data) {
                    setOffer(response.data);
                    setIsOpen(true);
                }
            } catch (error) {
                console.error("Failed to load offer:", error);
            }
        };

        fetchOffer();

        return () => {
            isMounted = false;
        };
    }, [isCustomer]);

    if (!isCustomer || !offer) {
        return null;
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm sm:p-6"
                    onClick={() => setIsOpen(false)}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ duration: 0.25 }}
                        onClick={(event) => event.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Special promotional offer"
                        className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/20 bg-white p-3 shadow-2xl dark:bg-gray-950 sm:rounded-3xl sm:p-5"
                    >
                        {/* Header */}
                        <div className="mb-3 flex items-center justify-between gap-3 px-1">
                            <div className="flex items-center gap-2">
                                <div className="rounded-lg bg-green-100 p-2 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                                    <Sparkles className="h-5 w-5" />
                                </div>

                                <div>
                                    <h2 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                                        Special Offer!
                                    </h2>

                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Exclusive promotion for you
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close offer"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-700 transition hover:bg-red-100 hover:text-red-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-red-950"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Offer Image */}
                        <div className="overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900">
                            <img
                                src={offer.displayUrl || offer.imageUrl}
                                alt="GreenBasket promotional offer"
                                className="mx-auto max-h-[70vh] w-full object-contain"
                            />
                        </div>

                        <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
                            Thank you for shopping with GreenBasket!
                        </p>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
