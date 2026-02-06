import { useState, Children, useRef, useLayoutEffect, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface StepperProps {
    children: React.ReactNode;
    initialStep?: number;
    onStepChange?: (step: number) => void;
    onFinalStepCompleted?: () => void;
    stepCircleContainerClassName?: string;
    stepContainerClassName?: string;
    contentClassName?: string;
    footerClassName?: string;
    backButtonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
    nextButtonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
    backButtonText?: string;
    nextButtonText?: string;
    disableStepIndicators?: boolean;
    renderStepIndicator?: (props: any) => React.ReactNode;
    hideFooter?: boolean;
}

export const Step = ({ children }: { children: React.ReactNode }) => {
    return <>{children}</>;
};

export default function Stepper({
    children,
    initialStep = 1,
    onStepChange = () => { },
    onFinalStepCompleted = () => { },
    stepCircleContainerClassName = '',
    stepContainerClassName = '',
    contentClassName = '',
    footerClassName = '',
    backButtonProps = {},
    nextButtonProps = {},
    backButtonText = 'Back',
    nextButtonText = 'Continue',
    disableStepIndicators = false,
    renderStepIndicator,
    hideFooter = false,
}: StepperProps) {
    const [currentStep, setCurrentStep] = useState(initialStep);
    const [direction, setDirection] = useState(0);
    const steps = Children.toArray(children);
    const totalSteps = steps.length;

    useEffect(() => {
        setCurrentStep(initialStep);
    }, [initialStep]);

    const handleNext = () => {
        if (currentStep < totalSteps) {
            setDirection(1);
            setCurrentStep((prev) => {
                const next = prev + 1;
                onStepChange(next);
                return next;
            });
        } else {
            onFinalStepCompleted();
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setDirection(-1);
            setCurrentStep((prev) => {
                const next = prev - 1;
                onStepChange(next);
                return next;
            });
        }
    };

    return (
        <div className={`flex flex-col gap-6 w-full ${stepContainerClassName}`}>
            {/* Step Indicators */}
            {!disableStepIndicators && (
                <div className={`flex items-center justify-between relative z-10 ${stepCircleContainerClassName}`}>
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-10 rounded-full" />
                    <div
                        className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 -z-10 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
                    />

                    {steps.map((_, index) => {
                        const stepNum = index + 1;
                        const isCompleted = stepNum < currentStep;
                        const isActive = stepNum === currentStep;

                        return (
                            <div key={index} className="flex flex-col items-center bg-white px-2">
                                <motion.div
                                    initial={false}
                                    animate={{
                                        backgroundColor: isActive || isCompleted ? '#4f46e5' : '#ffffff',
                                        borderColor: isActive || isCompleted ? '#4f46e5' : '#e2e8f0',
                                        color: isActive || isCompleted ? '#ffffff' : '#94a3b8',
                                        scale: isActive ? 1.1 : 1
                                    }}
                                    transition={{ duration: 0.3 }}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 cursor-default z-10`}
                                >
                                    {isCompleted ? (
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    ) : (
                                        stepNum
                                    )}
                                </motion.div>
                                {renderStepIndicator ? (
                                    renderStepIndicator({ step: stepNum, currentStep, totalSteps })
                                ) : (
                                    // Default Label (optional, can be passed via props or context if needed)
                                    null
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Content */}
            <div className={`flex-1 overflow-hidden p-1 ${contentClassName}`}>
                <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                        key={currentStep}
                        custom={direction}
                        variants={{
                            enter: (dir: number) => ({
                                x: dir > 0 ? 20 : -20,
                                opacity: 0,
                            }),
                            center: {
                                x: 0,
                                opacity: 1,
                            },
                            exit: (dir: number) => ({
                                x: dir > 0 ? -20 : 20,
                                opacity: 0,
                            }),
                        }}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="w-full"
                    >
                        {steps[currentStep - 1]}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Footer / Controls */}
            {!hideFooter && (
                <div className={`flex justify-between items-center pt-4 border-t border-slate-100 ${footerClassName}`}>
                    <button
                        onClick={handleBack}
                        disabled={currentStep === 1}
                        className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-colors ${currentStep === 1
                            ? 'text-slate-300 cursor-not-allowed'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                        {...backButtonProps}
                    >
                        {backButtonText}
                    </button>

                    <button
                        onClick={handleNext}
                        className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-500/25 transition-all hover:scale-105 active:scale-95"
                        {...nextButtonProps}
                    >
                        {currentStep === totalSteps ? 'Finish' : nextButtonText}
                    </button>
                </div>
            )}
        </div>
    );
}
