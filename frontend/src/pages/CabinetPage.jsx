import { Link } from 'react-router-dom';
import { CloudUpload, Layers, User } from 'lucide-react';
import { useAuth } from '../auth';
import './CabinetPage.css';

export default function CabinetPage() {
    const { user } = useAuth();

    return (
        <div className="cabinet-page">
            <h1 className="page-title">Личный кабинет — {user?.full_name}</h1>
            <p className="cabinet-subtitle">
                Управляйте своими работами, отслеживайте статус и проверяйте профиль
            </p>

            <div className="cabinet-grid">
                <Link to="/upload" className="card cabinet-card">
                    <CloudUpload size={56} strokeWidth={1.6} />
                    <h2 className="cabinet-card-title">Загрузить постер</h2>
                    <span className="btn btn-primary">Загрузить</span>
                </Link>

                <Link to="/my" className="card cabinet-card">
                    <Layers size={56} strokeWidth={1.6} />
                    <h2 className="cabinet-card-title">Мои работы</h2>
                    <span className="btn btn-primary">Перейти</span>
                </Link>

                <Link to="/profile" className="card cabinet-card">
                    <User size={56} strokeWidth={1.6} />
                    <h2 className="cabinet-card-title">Профиль</h2>
                    <span className="btn btn-primary">Перейти</span>
                </Link>
            </div>
        </div>
    );
}