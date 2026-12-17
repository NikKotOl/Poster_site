import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyPosters, getSections } from '../api';
import './MyWorksPage.css';

const STATUS_MAP = {
    pending: { label: 'На рассмотрении', background: '#FFF3C4', color: '#8a6d00' },
    approved: { label: 'Опубликовано', background: '#D8F5D8', color: '#1f7a1f' },
    rejected: { label: 'Отклонено', background: '#FDE0E0', color: '#b3261e' },
};

export default function MyWorksPage() {
    const [posters, setPosters] = useState([]);
    const [sections, setSections] = useState([]);
    const [tab, setTab] = useState('all'); // 'all' | 'approved'
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([getMyPosters(), getSections()])
            .then(([postersData, sectionsData]) => {
                setPosters(postersData);
                setSections(sectionsData);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    function getSectionTitle(sectionId) {
        return sections.find((s) => s.id === sectionId)?.title || '—';
    }

    const visiblePosters =
        tab === 'approved' ? posters.filter((p) => p.status === 'approved') : posters;

    return (
        <div className="myworks-page">
            <h1 className="page-title">Мои работы</h1>

            <div className="myworks-tabs">
                <button
                    type="button"
                    className={`btn ${tab === 'all' ? 'btn-accent' : 'btn-primary'}`}
                    onClick={() => setTab('all')}
                >
                    Все
                </button>
                <button
                    type="button"
                    className={`btn ${tab === 'approved' ? 'btn-accent' : 'btn-primary'}`}
                    onClick={() => setTab('approved')}
                >
                    Опубликованные
                </button>
            </div>

            {loading && <p className="muted">Загружаем работы…</p>}
            {error && <div className="error-text">{error}</div>}

            {!loading && !error && visiblePosters.length === 0 && (
                <div className="card myworks-empty">
                    <p>У вас пока нет работ</p>
                    <Link to="/upload" className="btn btn-accent">
                        Загрузить постер
                    </Link>
                </div>
            )}

            {!loading && !error && visiblePosters.length > 0 && (
                <div className="myworks-list">
                    {visiblePosters.map((poster) => {
                        const badge = STATUS_MAP[poster.status] || STATUS_MAP.pending;
                        const content = (
                            <>
                                <div className="myworks-info">
                                    <h2>{poster.title}</h2>
                                    <div className="myworks-meta">
                                        <span>{poster.authors}</span>
                                        <span>{getSectionTitle(poster.section_id)}</span>
                                        <span>{new Date(poster.created_at).toLocaleDateString('ru-RU')}</span>
                                    </div>
                                </div>
                                <span
                                    className="badge"
                                    style={{ background: badge.background, color: badge.color }}
                                >
                                    {badge.label}
                                </span>
                            </>
                        );

                        if (poster.status === 'approved') {
                            return (
                                <Link
                                    key={poster.id}
                                    to={`/posters/${poster.id}`}
                                    className="myworks-item clickable"
                                >
                                    {content}
                                </Link>
                            );
                        }

                        return (
                            <div key={poster.id} className="myworks-item">
                                {content}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}