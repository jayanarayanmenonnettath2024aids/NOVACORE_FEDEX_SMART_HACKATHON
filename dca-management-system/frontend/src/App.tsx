import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import CasesList from './pages/admin/CasesList';
import AIInsights from './pages/admin/AIInsights';
import CaseDetail from './pages/admin/CaseDetail';
import PersonHistory from './pages/admin/PersonHistory';
import SearchPage from './pages/admin/SearchPage';
import AuditPage from './pages/admin/AuditPage';
import DCAManagement from './pages/admin/DCAManagement';
import DCADetail from './pages/admin/DCADetail';
import AdminCaseList from './pages/admin/AdminCaseList';
import ImportCases from './pages/admin/ImportCases';
import PaymentQueue from './pages/admin/financials/PaymentQueue';
import SettlementRequests from './pages/admin/financials/SettlementRequests';
import NonPaymentQueue from './pages/admin/financials/NonPaymentQueue';
import ReconciliationDashboard from './pages/admin/financials/ReconciliationDashboard';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import ManagerCases from './pages/manager/ManagerCases';
import ManagerCaseDetail from './pages/manager/ManagerCaseDetail';
import AgentDashboard from './pages/agent/AgentDashboard';
import AgentMyCases from './pages/agent/AgentMyCases';
import AgentCaseUpdate from './pages/agent/AgentCaseUpdate';
import AgentManagement from './pages/manager/AgentManagement';
import AgentPerformance from './pages/manager/AgentPerformance';
import DCAPerformance from './pages/manager/DCAPerformance';
import SLAAlerts from './pages/manager/SLAAlerts';
import ActivityLogs from './pages/manager/ActivityLogs';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';
import AIChatBot from './components/AIChatBot';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
    const { user, isAuthenticated } = useAuth();

    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />; // Or unauthorized page
    }

    return <>{children}</>;
};

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Admin Routes */}
            <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminLayout />
                </ProtectedRoute>
            }>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="ai-insights" element={<AIInsights />} />
                <Route path="cases" element={<CasesList />} />
                <Route path="case/:caseId" element={<CaseDetail />} />
                <Route path="person/:customerId" element={<PersonHistory />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="audit" element={<AuditPage />} />
                <Route path="dca" element={<DCAManagement />} />
                <Route path="dca/:id" element={<DCADetail />} />
                <Route path="dca/:id" element={<DCADetail />} />
                <Route path="all-cases" element={<AdminCaseList />} />
                <Route path="import-cases" element={<ImportCases />} />
                <Route path="all-cases" element={<AdminCaseList />} />
                <Route path="import-cases" element={<ImportCases />} />
                {/* Financials */}
                <Route path="financials/payments" element={<PaymentQueue />} />
                <Route path="financials/non-payments" element={<NonPaymentQueue />} />
                <Route path="financials/settlements" element={<SettlementRequests />} />
                <Route path="financials/reconciliation" element={<ReconciliationDashboard />} />
            </Route>

            {/* Manager Routes */}
            <Route path="/dca" element={
                <ProtectedRoute allowedRoles={['MANAGER', 'DCA_MANAGER']}>
                    <DashboardLayout />
                </ProtectedRoute>
            }>
                <Route index element={<Navigate to="/dca/dashboard" replace />} />
                <Route path="dashboard" element={<ManagerDashboard />} />
                <Route path="cases" element={<ManagerCases />} />
                <Route path="case/:id" element={<ManagerCaseDetail />} />
                <Route path="agents" element={<AgentManagement />} />
                <Route path="performance/agents" element={<AgentPerformance />} />
                <Route path="performance/dca" element={<DCAPerformance />} />
                <Route path="sla" element={<SLAAlerts />} />
                <Route path="logs" element={<ActivityLogs />} />
            </Route>

            {/* Agent Routes */}
            <Route path="/agent" element={
                <ProtectedRoute allowedRoles={['AGENT']}>
                    <DashboardLayout />
                </ProtectedRoute>
            }>
                <Route index element={<Navigate to="/agent/dashboard" replace />} />
                <Route path="dashboard" element={<AgentDashboard />} />
                <Route path="cases" element={<AgentMyCases />} />
                <Route path="case/:id" element={<AgentCaseUpdate />} />
            </Route>

        </Routes>
    );
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <AppRoutes />
                <AIChatBot />
            </Router>
        </AuthProvider>
    );
}

export default App;
