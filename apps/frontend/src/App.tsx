import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { useAuthStore } from '@/stores/auth.store'
import CheckInPage from '@/pages/CheckInPage'

// Lazy-loaded pages so public lightweight routes like /check-in/:token
// do not wait for the entire admin/portal bundle in dev mode on mobile.
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage'))
const AdminRegisterPage = lazy(() => import('@/pages/AdminRegisterPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const BookingCalendarPage = lazy(() => import('@/pages/BookingCalendarPage'))
const CustomersPage = lazy(() => import('@/pages/CustomersPage'))
const CustomerDetailPage = lazy(() => import('@/pages/CustomerDetailPage'))
const CourtsPage = lazy(() => import('@/pages/CourtsPage'))
const InvoicesPage = lazy(() => import('@/pages/InvoicesPage'))
const PrintInvoicePage = lazy(() => import('@/pages/PrintInvoicePage'))
const ReportsPage = lazy(() => import('@/pages/ReportsPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const InventoryPage = lazy(() => import('@/pages/InventoryPage'))
const VenuesPage = lazy(() => import('@/pages/VenuesPage'))
const PortalPage = lazy(() => import('@/pages/PortalPage'))
const PortalBookingVisual = lazy(() => import('@/pages/PortalBookingVisual'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const PortalLoginPage = lazy(() => import('@/pages/PortalLoginPage'))
const PortalForgotPasswordPage = lazy(() => import('@/pages/PortalForgotPasswordPage'))
const BookingRequestsPage = lazy(() => import('@/pages/BookingRequestsPage'))
const ExploreContentPage = lazy(() => import('@/pages/ExploreContentPage'))
const VenueReviewsPage = lazy(() => import('@/pages/VenueReviewsPage'))
const StaffPage = lazy(() => import('@/pages/StaffPage'))
const PortalLayout = lazy(() => import('@/components/portal/PortalLayout'))
const AppLayout = lazy(() => import('@/components/layout/AppLayout').then((m) => ({ default: m.AppLayout })))
const ChatBotWidget = lazy(() => import('@/components/chatbot/ChatBotWidget').then((m) => ({ default: m.ChatBotWidget })))

function PageFallback() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
            Đang tải...
        </div>
    )
}


function RoleGuard({ allowedRoles, children }: { allowedRoles: string[]; children: React.ReactNode }) {
    const { user } = useAuthStore()
    const role = user?.role || 'STAFF'
    if (!allowedRoles.includes(role)) {
        return <Navigate to={role === 'STAFF' ? '/calendar' : '/'} replace />
    }
    return <>{children}</>
}

function App() {
    const { isAuthenticated } = useAuthStore()

    return (
        <>
            <Suspense fallback={<PageFallback />}>
                <Routes>
                {/* Public routes */}
                <Route
                    path="/login"
                    element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
                />
                <Route
                    path="/forgot-password"
                    element={isAuthenticated ? <Navigate to="/" replace /> : <ForgotPasswordPage />}
                />
                <Route
                    path="/admin-register"
                    element={isAuthenticated ? <Navigate to="/" replace /> : <AdminRegisterPage />}
                />

                {/* Print routes - no layout */}
                <Route
                    path="/invoices/:id/print"
                    element={isAuthenticated ? <PrintInvoicePage /> : <Navigate to="/login" replace />}
                />

                {/* Alobo Clone Portal */}
                {/* Alobo Clone Portal Auth - No Bottom Nav */}
                <Route
                    path="/dang-ky"
                    element={<RegisterPage />}
                />

                <Route
                    path="/dang-nhap"
                    element={<PortalLoginPage />}
                />

                <Route
                    path="/client-forgot-password"
                    element={<PortalForgotPasswordPage />}
                />
                <Route path="/check-in/:token" element={<CheckInPage />} />

                {/* Alobo Clone Portal Layout */}
                <Route element={<PortalLayout />}>
                    <Route
                        path="/trang-chu"
                        element={<PortalPage />}
                    />
                    <Route
                        path="/dat-lich/:venueId"
                        element={<PortalBookingVisual />}
                    />
                    <Route
                        path="/dat-lich/:venueId/:courtId"
                        element={<PortalBookingVisual />}
                    />
                </Route>

                {/* Protected routes */}
                <Route
                    path="/*"
                    element={
                        isAuthenticated ? (
                            <AppLayout>
                                <Routes>
                                    <Route path="/" element={<RoleGuard allowedRoles={['ADMIN', 'MANAGER']}><DashboardPage /></RoleGuard>} />
                                    <Route path="/calendar" element={<BookingCalendarPage />} />
                                    <Route path="/booking-requests" element={<BookingRequestsPage />} />
                                    <Route path="/customers" element={<CustomersPage />} />
                                    <Route path="/customers/:id" element={<CustomerDetailPage />} />
                                    <Route path="/courts" element={<RoleGuard allowedRoles={['ADMIN', 'MANAGER']}><CourtsPage /></RoleGuard>} />
                                    <Route path="/invoices" element={<InvoicesPage />} />
                                    <Route path="/inventory" element={<InventoryPage />} />
                                    <Route path="/venues" element={<RoleGuard allowedRoles={['ADMIN']}><VenuesPage /></RoleGuard>} />
                                    <Route path="/reports" element={<RoleGuard allowedRoles={['ADMIN']}><ReportsPage /></RoleGuard>} />
                                    <Route path="/staff" element={<RoleGuard allowedRoles={['ADMIN']}><StaffPage /></RoleGuard>} />
                                    <Route path="/settings" element={<RoleGuard allowedRoles={['ADMIN']}><SettingsPage /></RoleGuard>} />
                                    <Route path="/explore-content" element={<RoleGuard allowedRoles={['ADMIN']}><ExploreContentPage /></RoleGuard>} />
                                    <Route path="/venue-reviews" element={<RoleGuard allowedRoles={['ADMIN', 'MANAGER']}><VenueReviewsPage /></RoleGuard>} />
                                    <Route path="*" element={<Navigate to="/" replace />} />
                                </Routes>
                            </AppLayout>
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />
            </Routes>
            {isAuthenticated && <ChatBotWidget />}
            </Suspense>
            <Toaster />
        </>
    )
}

export default App
