import { motion } from "framer-motion";
import { Brain, FileText, BarChart3, Users, Lock, Zap } from "lucide-react";
import CardSwap, { Card } from "../CardSwap/CardSwap";

const features = [
    {
        icon: <Brain className="w-8 h-8 text-indigo-400" />,
        title: "AI-Driven Insights",
        description: "Predict payment probability and optimize recovery strategies using our advanced machine learning models.",
    },
    {
        icon: <FileText className="w-8 h-8 text-purple-400" />,
        title: "Automated Workflows",
        description: "Streamline the entire debt collection process with intelligent automation and trigger-based actions.",
    },
    {
        icon: <BarChart3 className="w-8 h-8 text-cyan-400" />,
        title: "Real-time Analytics",
        description: "Monitor agency performance, recovery rates, and agent metrics with live dashboards and reports.",
    },
    {
        icon: <Users className="w-8 h-8 text-emerald-400" />,
        title: "Agent Management",
        description: "Empower your team with tools for case assignment, performance tracking, and compliance monitoring.",
    },
    {
        icon: <Lock className="w-8 h-8 text-rose-400" />,
        title: "Compliance & Security",
        description: "Stay compliant with regulations and ensure data security with our SOC2 certified platform.",
    },
    {
        icon: <Zap className="w-8 h-8 text-yellow-400" />,
        title: "Omnichannel Engagement",
        description: "Reach debtors through their preferred channels - SMS, Email, Voice - for higher engagement rates.",
    },
];

export default function Features() {
    return (
        <section id="features" className="py-24 relative overflow-hidden">
            {/* Decorative background blobs - adjusted for light theme */}
            <div className="absolute top-1/4 left-0 w-[500px] h-[500px] bg-indigo-200/30 rounded-full blur-[100px]" />
            <div className="absolute bottom-1/4 right-0 w-[500px] h-[500px] bg-purple-200/30 rounded-full blur-[100px]" />

            <div className="container mx-auto max-w-6xl relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    {/* Left: Section Details */}
                    <div className="text-left space-y-6">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-semibold"
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                            </span>
                            Powerful Features
                        </motion.div>

                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.1 }}
                            className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-[1.15]"
                        >
                            Capabilities that <br />
                            <span className="text-indigo-600">Drive Results</span>
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                            className="text-lg text-slate-600 leading-relaxed max-w-lg font-medium"
                        >
                            Everything you need to modernize your debt collection operations. Our platform leverages AI to prioritize cases, automate workflows, and ensure compliance, all while maintaining positive customer relationships.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.3 }}
                            className="flex flex-wrap gap-4 pt-4"
                        >
                            <div className="px-5 py-3 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-3">
                                <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
                                <span className="font-semibold text-slate-700">Fast Setup</span>
                            </div>
                            <div className="px-5 py-3 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-3">
                                <Lock className="w-5 h-5 text-emerald-500 fill-emerald-500" />
                                <span className="font-semibold text-slate-700">Secure</span>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right: Card Swap Deck */}
                    <div className="relative h-[600px] w-full flex items-center justify-center lg:justify-end">
                        <CardSwap width={420} height={520} cardDistance={40} verticalDistance={50} skewAmount={3} delay={3000}>
                            {features.map((feature, index) => (
                                <Card
                                    key={index}
                                    customClass="p-10 rounded-[2.5rem] bg-white/90 backdrop-blur-2xl border border-white/60 shadow-2xl flex flex-col justify-center items-start text-left"
                                    style={{
                                        background: 'linear-gradient(145deg, rgba(255,255,255,0.98) 0%, rgba(240,244,255,0.95) 100%)',
                                    }}
                                >
                                    <div className="mb-8 bg-indigo-50/80 w-20 h-20 rounded-2xl flex items-center justify-center ring-1 ring-indigo-100 shadow-sm scale-110">
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-3xl font-extrabold text-slate-900 mb-5 tracking-tight">
                                        {feature.title}
                                    </h3>
                                    <p className="text-slate-600 leading-relaxed text-lg font-medium">
                                        {feature.description}
                                    </p>
                                </Card>
                            ))}
                        </CardSwap>
                    </div>
                </div>
            </div>
        </section>
    );
}
