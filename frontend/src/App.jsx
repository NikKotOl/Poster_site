import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './auth.jsx'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import PosterPage from './pages/PosterPage.jsx'
import CabinetPage from './pages/CabinetPage.jsx'
import UploadPage from './pages/UploadPage.jsx'
import MyWorksPage from './pages/MyWorksPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ContactsPage from './pages/ContactsPage.jsx'
import ForbiddenPage from './pages/ForbiddenPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route element={<Layout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/posters/:id" element={<PosterPage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/contacts" element={<ContactsPage />} />
                        <Route path="/403" element={<ForbiddenPage />} />

                        <Route element={<ProtectedRoute />}>
                            <Route path="/cabinet" element={<CabinetPage />} />
                            <Route path="/my" element={<MyWorksPage />} />
                            <Route path="/profile" element={<ProfilePage />} />
                        </Route>

                        <Route element={<ProtectedRoute roles={['participant', 'admin']} />}>
                            <Route path="/upload" element={<UploadPage />} />
                        </Route>

                        <Route path="*" element={<NotFoundPage />} />
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}