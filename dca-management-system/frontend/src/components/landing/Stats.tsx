import { motion } from "framer-motion";

const stats = [
    { value: "40%", label: "Increase in Recovery" },
    { value: "5000+", label: "Active Cases" },
    { value: "24/7", label: "Automated Support" },
    { value: "99%", label: "Client Satisfaction" },
];

export default function Stats() {
    return (
        <section className="py-20 border-y border-white/30 relative overflow-hidden bg-white/40 backdrop-blur-md shadow-sm">
            <div className="absolute inset-0 bg-transparent bg-[radial-gradient(#00000008_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.5 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
                            className="text-center"
                        >
                            <div className="text-4xl md:text-5xl lg:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-slate-900 to-slate-600 mb-2">
                                {stat.value}
                            </div>
                            <div className="text-sm md:text-base text-slate-700 font-bold tracking-wide uppercase">
                                {stat.label}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
