import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../auth';
import './LoginPage.css';

export default function RegisterPage() {
    const { user, signUp } = useAuth();
    const navigate = useNavigate();

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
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
        const trimmedName = fullName.trim();
        if (!trimmedName || trimmedName.length > 150) {
            nextErrors.fullName = 'Введите ФИО (до 150 символов)';
        }
        if (!email.includes('@')) {
            nextErrors.email = 'Введите корректный email';
        }
        if (password.length < 8 || password.length > 128) {
            nextErrors.password = 'Пароль должен быть от 8 до 128 символов';
        }
        if (confirmPassword !== password) {
            nextErrors.confirmPassword = 'Пароли не совпадают';
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setSubmitting(true);
        try {
            await signUp({ full_name: trimmedName, email, password });
            navigate('/cabinet', { replace: true });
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
                <h1 className="auth-title">Регистрация</h1>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="field">
                        <label htmlFor="reg-name">Фамилия и имя</label>
                        <input
                            id="reg-name"
                            type="text"
                            className="input"
                            placeholder="Иванов Иван"
                            maxLength={150}
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                        />
                        {errors.fullName && <div className="error-text">{errors.fullName}</div>}
                    </div>

                    <div className="field">
                        <label htmlFor="reg-email">email</label>
                        <input
                            id="reg-email"
                            type="email"
                            className="input"
                            placeholder="name@example.ru"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        {errors.email && <div className="error-text">{errors.email}</div>}
                    </div>

                    <div className="field">
                        <label htmlFor="reg-password">Пароль</label>
                        <div className="auth-password-wrap">
                            <input
                                id="reg-password"
                                type={showPassword ? 'text' : 'password'}
                                className="input"
                                placeholder="Введите пароль"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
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
                    </div>

                    <div className="field">
                        <label htmlFor="reg-confirm">Подтвердите пароль</label>
                        <div className="auth-password-wrap">
                            <input
                                id="reg-confirm"
                                type={showConfirm ? 'text' : 'password'}
                                className="input"
                                placeholder="Введите пароль ещё раз"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                            <button
                                type="button"
                                className="auth-eye-btn"
                                onClick={() => setShowConfirm((prev) => !prev)}
                                aria-label="Показать или скрыть пароль"
                            >
                                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {errors.confirmPassword && <div className="error-text">{errors.confirmPassword}</div>}
                    </div>

                    <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
                        {submitting ? 'Отправка…' : 'Зарегистрироваться'}
                    </button>

                    {submitError && <div className="error-text">{submitError}</div>}
                </form>

                <div className="auth-footer">
                    Уже есть аккаунт? <Link to="/login">Войти</Link>
                </div>
            </div>
        </div>
    );
}