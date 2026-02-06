import { Link } from "react-router-dom";
import { Twitter, Linkedin, Facebook, Github } from "lucide-react";

export default function Footer() {
    return (
        <footer className="pt-20 pb-10 border-t border-white/20 bg-white/90">
            <div className="container mx-auto px-6 max-w-6xl">
                <div className="grid md:grid-cols-4 gap-12 mb-16">
                    <div className="space-y-4">
                        <Link to="/" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                                F
                            </div>
                            <span className="text-xl font-bold text-slate-900">
                                FedEx<span className="text-indigo-600">DCA</span>
                            </span>
                        </Link>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            Empowering agencies with intelligent tools for better debt recovery and customer relationships.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-slate-900 font-bold mb-4">Platform</h4>
                        <ul className="space-y-2 text-sm text-slate-600">
                            <li><Link to="#" className="hover:text-indigo-600 transition-colors">Features</Link></li>
                            <li><Link to="#" className="hover:text-indigo-600 transition-colors">Pricing</Link></li>
                            <li><Link to="#" className="hover:text-indigo-600 transition-colors">Integrations</Link></li>
                            <li><Link to="#" className="hover:text-indigo-600 transition-colors">API Docs</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-slate-900 font-bold mb-4">Company</h4>
                        <ul className="space-y-2 text-sm text-slate-600">
                            <li><Link to="#" className="hover:text-indigo-600 transition-colors">About Us</Link></li>
                            <li><Link to="#" className="hover:text-indigo-600 transition-colors">Careers</Link></li>
                            <li><Link to="#" className="hover:text-indigo-600 transition-colors">Blog</Link></li>
                            <li><Link to="#" className="hover:text-indigo-600 transition-colors">Legal</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-slate-900 font-bold mb-4">Stay Updated</h4>
                        <div className="flex flex-col gap-3">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="bg-white/50 border border-indigo-100 rounded-lg px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-400"
                            />
                            <button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors">
                                Subscribe
                            </button>
                        </div>
                    </div>
                </div>

                <div className="border-t border-indigo-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-slate-500 text-sm">
                        © {new Date().getFullYear()} FedEx DCA System. All rights reserved.
                    </div>
                    <div className="flex items-center gap-4">
                        <Link to="#" className="text-slate-500 hover:text-indigo-600 transition-colors">
                            <Twitter className="w-5 h-5" />
                        </Link>
                        <Link to="#" className="text-slate-500 hover:text-indigo-600 transition-colors">
                            <Linkedin className="w-5 h-5" />
                        </Link>
                        <Link to="#" className="text-slate-500 hover:text-indigo-600 transition-colors">
                            <Github className="w-5 h-5" />
                        </Link>
                        <Link to="#" className="text-slate-500 hover:text-indigo-600 transition-colors">
                            <Facebook className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
