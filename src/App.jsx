import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Header, Footer } from './components/layout';
import { ProtectedRoute } from './components/ProtectedRoute';

// User Pages
import { HomePage } from './pages/user/HomePage';
import { BlogListPage } from './pages/user/BlogListPage';
import { BlogDetailPage } from './pages/user/BlogDetailPage';
import { SubmitBlogPage } from './pages/user/SubmitBlogPage';
import { SubscribePage } from './pages/user/SubscribePage';

// Admin Pages
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { BlogModerationPage } from './pages/admin/BlogModerationPage';
import { SubscribersPage } from './pages/admin/SubscribersPage';

function App() {
    return (
        <BrowserRouter>
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: '#fff',
                        color: '#171717',
                        border: '1px solid #e5e5e5',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        fontSize: '14px',
                    },
                }}
            />

            <div className="flex flex-col min-h-screen">
                <Header />

                <main className="flex-grow">
                    <Routes>
                        {/* User Routes */}
                        <Route path="/" element={<HomePage />} />
                        <Route path="/blogs" element={<BlogListPage />} />
                        <Route path="/blogs/:slug" element={<BlogDetailPage />} />
                        <Route path="/submit" element={<SubmitBlogPage />} />
                        <Route path="/subscribe" element={<SubscribePage />} />

                        {/* Admin Routes */}
                        <Route path="/admin/login" element={<AdminLogin />} />
                        <Route path="/admin/dashboard" element={
                            <ProtectedRoute><AdminDashboard /></ProtectedRoute>
                        } />
                        <Route path="/admin/moderation" element={
                            <ProtectedRoute><BlogModerationPage /></ProtectedRoute>
                        } />
                        <Route path="/admin/subscribers" element={
                            <ProtectedRoute><SubscribersPage /></ProtectedRoute>
                        } />

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>

                <Footer />
            </div>
        </BrowserRouter>
    );
}

export default App;
