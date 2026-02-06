"use client";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../utils/cn";

export const ContainerTextFlip = ({
    words,
    duration = 3000,
    className,
}: {
    words: string[];
    duration?: number;
    className?: string;
}) => {
    const [currentWord, setCurrentWord] = useState(words[0]);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        let index = 0;
        const interval = setInterval(() => {
            index++;
            if (index === words.length) {
                index = 0;
            }
            setCurrentWord(words[index]);
        }, duration);
        return () => clearInterval(interval);
    }, [words, duration]);

    return (
        <div className={cn("inline-block align-bottom overflow-hidden h-[1.5em] w-fit", className)}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentWord}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    transition={{ duration: 0.3 }}
                    className="inline-block"
                >
                    {currentWord}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};
