import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Zap, Globe } from "lucide-react";
import DecryptedText from "../DecryptedText";

export default function Hero() {
    return (
        <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
            {/* Removed Background Gradients to let Waves show through */}

            <div className="container mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
                {/* Left Content */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="space-y-10 text-center lg:text-left pt-10"
                >
                    <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/60 border border-white/50 shadow-sm text-indigo-700 text-sm font-semibold backdrop-blur-md">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                        </span>
                        AI-Powered Debt Recovery
                    </div>

                    <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                        Recover Debt with <br className="hidden md:block" />
                        <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                            Precision & Empathy
                        </span>
                    </h1>

                    <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
                        The next-generation DCA platform powered by FedEx intelligence.
                        Prioritize cases, predict recovery, and maintain customer relationships using advanced AI.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start">
                        <Link to="/login">
                            <button className="group relative px-8 py-4 rounded-full bg-slate-900 text-white font-bold text-lg shadow-xl shadow-indigo-900/10 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden w-full sm:w-auto">
                                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-slate-900 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                    <DecryptedText
                                        text="Launch"
                                        speed={80}
                                        maxIterations={20}
                                        animateOn="hover"
                                        className="inline-block"
                                        sequential
                                    />
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </span>
                            </button>
                        </Link>
                        <button
                            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                            className="px-8 py-4 rounded-full bg-white/70 text-slate-900 font-bold backdrop-blur-md border border-white/60 hover:bg-white hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 w-full sm:w-auto"
                        >
                            <span className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
                                <Globe className="w-4 h-4 text-indigo-600" />
                            </span>
                            Visual Tour
                        </button>
                    </div>

                    <div className="pt-8 border-t border-slate-200/60 flex items-center justify-center lg:justify-start gap-10 text-slate-600 text-sm font-semibold">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-emerald-500" />
                            <span>SOC2 Compliant</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Zap className="w-5 h-5 text-amber-500" />
                            <span>99.9% Uptime</span>
                        </div>
                    </div>
                </motion.div>

                {/* Right Content - Abstract Visual/Dashboard Preview - Removed Cubes */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                    className="relative hidden lg:flex items-center justify-center h-[600px] w-full"
                >
                    {/* Placeholder for future visual or just empty to show Waves */}
                </motion.div>
            </div>
        </section>
    );
}
