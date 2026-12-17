import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../auth';
import './LoginPage.css';

export default function LoginPage() {
    const { user, signIn } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            navigate('/cabinet', { replace: true });
        }
    }, [user, navigate]);

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitError('');

        const nextErrors = {};
        if (!email.includes('@')) {
            nextErrors.email = 'Введите корректный email';
        }
        if (password.length < 8) {
            nextErrors.password = 'Пароль должен быть не короче 8 символов';
        }
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setSubmitting(true);
        try {
            await signIn(email, password);
            navigate(location.state?.from || '/cabinet', { replace: true });
        } catch (err) {
            setSubmitError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-brand">
                Кадр<span>Науки</span>
            </div>

            <div className="card auth-card">
                <h1 className="auth-title">Вход в аккаунт</h1>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="field">
                        <label htmlFor="login-email">email</label>
                        <input
                            id="login-email"
                            type="email"
                            className="input"
                            placeholder="name@example.ru"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        {errors.email && <div className="error-text">{errors.email}</div>}
                    </div>

                    <div className="field">
                        <label htmlFor="login-password">Пароль</label>
                        <div className="auth-password-wrap">
                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                className="input"
                                placeholder="Введите пароль"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={submitError ? { borderColor: 'var(--danger)' } : undefined}
                            />
                            <button
                                type="button"
                                className="auth-eye-btn"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label="Показать или скрыть пароль"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {errors.password && <div className="error-text">{errors.password}</div>}
                        {submitError && <div className="error-text">{submitError}</div>}
                    </div>

                    <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
                        {submitting ? 'Отправка…' : 'Вход'}
                    </button>
                </form>

                <div className="auth-footer">
                    Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
                </div>
            </div>
        </div>
    );
}