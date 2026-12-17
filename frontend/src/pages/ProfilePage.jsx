import { useAuth } from '../auth';

const ROLE_LABELS = {
    participant: 'Участник',
    reviewer: 'Рецензент',
    admin: 'Администратор',
};

export default function ProfilePage() {
    const { user } = useAuth();

    return (
        <div style={{ padding: '28px 0 48px' }}>
            <h1 className="page-title">Профиль</h1>

            <div className="card" style={{ maxWidth: '520px' }}>
                <div className="field" style={{ marginBottom: '16px' }}>
                    <span className="muted">ФИО</span>
                    <strong>{user?.full_name}</strong>
                </div>

                <div className="field" style={{ marginBottom: '16px' }}>
                    <span className="muted">email</span>
                    <strong>{user?.email}</strong>
                </div>

                <div className="field">
                    <span className="muted">Роль</span>
                    <strong>{ROLE_LABELS[user?.role] || user?.role}</strong>
                </div>
            </div>
        </div>
    );
}