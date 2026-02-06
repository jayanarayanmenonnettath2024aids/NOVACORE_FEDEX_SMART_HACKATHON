import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Menu, X } from "lucide-react";

const navItems = [
    { name: "Features", link: "#features" },
    { name: "Solutions", link: "#solutions" },
    { name: "Testimonials", link: "#testimonials" },
];

export default function Navbar() {
    const { scrollY } = useScroll();
    const [hidden, setHidden] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useMotionValueEvent(scrollY, "change", (latest) => {
        const previous = scrollY.getPrevious() || 0;
        if (latest > previous && latest > 150) {
            setHidden(true);
        } else {
            setHidden(false);
        }

        if (latest > 50) {
            setScrolled(true);
        } else {
            setScrolled(false);
        }
    });

    return (
        <motion.header
            variants={{
                visible: { y: 0 },
                hidden: { y: "-100%" },
            }}
            animate={hidden ? "hidden" : "visible"}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className={`fixed top-0 left-0 right-0 z-[100] flex justify-center pt-4 transition-all duration-300 ${mobileMenuOpen ? 'z-[100]' : ''}`}
        >
            <div
                className={`relative flex items-center justify-between px-6 py-3 w-[95%] max-w-6xl rounded-full transition-all duration-300 ${scrolled || mobileMenuOpen
                    ? "bg-slate-900/95 border border-white/10 shadow-lg shadow-purple-500/10"
                    : "bg-transparent border border-transparent"
                    }`}
            >
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:shadow-indigo-500/50 transition-all">
                        F
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                        FedEx<span className="text-indigo-600">DCA</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-8">
                    {navItems.map((item) => (
                        <a
                            key={item.name}
                            href={item.link}
                            className="text-sm font-medium text-slate-700 hover:text-indigo-700 transition-colors relative group"
                        >
                            {item.name}
                            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all group-hover:w-full" />
                        </a>
                    ))}
                </nav>

                {/* Desktop CTA */}
                <div className="hidden md:flex items-center gap-4">
                    <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-indigo-700 transition-colors">
                        Sign In
                    </Link>

                </div>

                {/* Mobile Toggle */}
                <button
                    className="md:hidden text-slate-700 hover:text-indigo-700"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    {mobileMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -20 }}
                    className="absolute top-20 left-0 right-0 px-4 md:hidden"
                >
                    <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
                        {navItems.map((item) => (
                            <a
                                key={item.name}
                                href={item.link}
                                className="text-lg font-medium text-slate-300 hover:text-indigo-400"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {item.name}
                            </a>
                        ))}
                        <div className="h-px bg-white/10 my-2" />
                        <Link to="/login" className="text-center py-2 text-slate-300 hover:text-white">
                            Sign In
                        </Link>

                    </div>
                </motion.div>
            )}
        </motion.header>
    );
}
