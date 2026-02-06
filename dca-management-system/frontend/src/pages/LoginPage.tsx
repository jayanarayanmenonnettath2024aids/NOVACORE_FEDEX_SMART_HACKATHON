import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Loader2 } from 'lucide-react';
import Spline from '@splinetool/react-spline';
import DecryptedText from '../components/DecryptedText';
import { Tabs, TabsList, TabsTrigger } from '../components/lightswind/tabs';
import { FloatingNav } from '../components/ui/floating-navbar';
import { IconHome, IconMessage, IconUser } from '@tabler/icons-react';

export default function LoginPage() {
    const [email, setEmail] = useState('admin@fedex.com');
    const [password, setPassword] = useState('password123');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false); // Keep isLoading for button state, will need to be managed
    const { login } = useAuth();
    const navigate = useNavigate();

    const [role, setRole] = useState<UserRole>('ADMIN');

    const handleRoleChange = (newRole: UserRole) => {
        setRole(newRole);
        // Pre-fill credentials based on role for easy testing
        switch (newRole) {
            case 'ADMIN':
                setEmail('admin@fedex.com');
                setPassword('password123');
                break;
            case 'MANAGER':
                setEmail('manager@dca-alpha.com');
                setPassword('password123');
                break;
            case 'DCA_MANAGER':
                setEmail('manager@dca-alpha.com');
                setPassword('password123');
                break;
            case 'AGENT':
                setEmail('agent.smith@dca-alpha.com');
                setPassword('password123');
                break;
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        const user = await login(email, password);
        setIsLoading(false);
        if (user) {
            // Role-based redirection rule: Role decides the PORTAL
            switch (user.role) {
                case 'ADMIN':
                    navigate('/admin/dashboard');
                    break;
                case 'DCA_MANAGER':
                case 'MANAGER': // Support legacy/seed data if not updated yet
                    navigate('/dca/dashboard');
                    break;
                case 'DCA_AGENT':
                case 'AGENT':
                    navigate('/agent/cases');
                    break;
                default:
                    navigate('/');
            }
        } else {
            setError('Invalid credentials');
        }
    };

    return (
        <div className="min-h-screen w-full flex">
            {/* ... Navbar and Left Side ... */}
            <FloatingNav navItems={[
                { name: "Home", link: "/", icon: <IconHome className="h-4 w-4 text-neutral-500 dark:text-white" /> },
                { name: "About", link: "/about", icon: <IconUser className="h-4 w-4 text-neutral-500 dark:text-white" /> },
                { name: "Contact", link: "/contact", icon: <IconMessage className="h-4 w-4 text-neutral-500 dark:text-white" /> },
            ]} />

            <div className="hidden lg:block lg:w-1/2 relative bg-slate-900 overflow-hidden">
                <Link to="/" className="absolute top-8 left-8 z-50 text-white/50 hover:text-white transition-colors flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                    Back to Home
                </Link>
                <div className="w-full h-full transform scale-[1.2]">
                    <Spline
                        scene="https://prod.spline.design/HqQsfm5g3A2epH4D/scene.splinecode"
                        className="w-full h-full"
                    />
                </div>
            </div>

            <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-8">
                <div className="w-full max-w-md">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-slate-900 mb-3">
                            <DecryptedText
                                text="Welcome Back"
                                speed={100}
                                maxIterations={20}
                                characters="ABCD1234!?"
                                className="text-3xl font-bold text-foreground"
                                encryptedClassName="text-primary"
                                animateOn="view"
                                sequential
                            />
                        </h2>
                        <p className="text-slate-500">Sign in to the DCA Portal to continue</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">{error}</div>}

                        <div className="space-y-4">
                            <label className="text-sm font-medium text-slate-700">Select Role</label>
                            <Tabs value={role} onValueChange={(v) => handleRoleChange(v as UserRole)} className="w-full">
                                <TabsList className="w-full flex justify-between bg-slate-100 p-1 mb-2 h-12">
                                    <TabsTrigger value="ADMIN" className="flex-1">ADMIN</TabsTrigger>
                                    <TabsTrigger value="MANAGER" className="flex-1">MANAGER</TabsTrigger>
                                    <TabsTrigger value="AGENT" className="flex-1">AGENT</TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                                    placeholder="name@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                                <input
                                    type="password"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 flex justify-center items-center h-12"
                        >
                            {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : "Sign In"}
                        </button>
                    </form>
                </div>
            </div >
        </div >
    );
}
