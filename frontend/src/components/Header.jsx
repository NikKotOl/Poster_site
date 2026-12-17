import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, User } from 'lucide-react';
import { useAuth } from '../auth';
import './Header.css';

export default function Header() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const [openMenu, setOpenMenu] = useState(null); // 'bell' | 'user' | null
    const actionsRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (actionsRef.current && !actionsRef.current.contains(e.target)) {
                setOpenMenu(null);
            }
        }
        function handleKeyDown(e) {
            if (e.key === 'Escape') {
                setOpenMenu(null);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    function toggleMenu(name) {
        setOpenMenu((prev) => (prev === name ? null : name));
    }

    function closeMenu() {
        setOpenMenu(null);
    }

    function handleLogout() {
        closeMenu();
        signOut();
        navigate('/');
    }

    return (
        <header className="header">
            <div className="container header-inner">
                <Link to="/" className="header-logo" onClick={closeMenu}>
                    Кадр<span>Науки</span>
                </Link>

                <nav className="header-nav">
                    <NavLink to="/" end className="header-link" onClick={closeMenu}>
                        Главная
                    </NavLink>
                    {user && (
                        <NavLink to="/my" className="header-link" onClick={closeMenu}>
                            Мои работы
                        </NavLink>
                    )}
                </nav>

                <div className="header-actions" ref={actionsRef}>
                    {!user ? (
                        <>
                            <Link to="/login" className="btn btn-primary" onClick={closeMenu}>
                                Войти
                            </Link>
                            <Link to="/upload" className="btn btn-accent" onClick={closeMenu}>
                                Загрузить постер
                            </Link>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                className="header-icon-btn"
                                aria-label="Уведомления"
                                onClick={() => toggleMenu('bell')}
                            >
                                <Bell size={26} />
                            </button>

                            <span className="header-divider" />

                            <button
                                type="button"
                                className="header-icon-btn"
                                aria-label="Меню пользователя"
                                onClick={() => toggleMenu('user')}
                            >
                                <User size={26} />
                            </button>

                            {openMenu === 'bell' && (
                                <div className="header-dropdown">
                                    <h3 className="header-dropdown-title">Уведомления</h3>
                                    <p className="header-dropdown-empty">Новых уведомлений нет</p>
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        style={{ width: '100%' }}
                                        onClick={closeMenu}
                                    >
                                        Отметить все прочитанными
                                    </button>
                                </div>
                            )}

                            {openMenu === 'user' && (
                                <div className="header-dropdown">
                                    <div className="header-user-name">
                                        <User size={20} />
                                        <span>{user.full_name}</span>
                                    </div>
                                    <div className="header-menu-list">
                                        <Link to="/profile" className="header-menu-item" onClick={closeMenu}>
                                            Профиль
                                        </Link>
                                        <Link to="/cabinet" className="header-menu-item" onClick={closeMenu}>
                                            Личный кабинет
                                        </Link>
                                        <Link to="/about" className="header-menu-item" onClick={closeMenu}>
                                            О конференции
                                        </Link>
                                        <Link to="/contacts" className="header-menu-item" onClick={closeMenu}>
                                            Наши контакты
                                        </Link>
                                        <button
                                            type="button"
                                            className="header-menu-item logout"
                                            onClick={handleLogout}
                                        >
                                            Выйти
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}