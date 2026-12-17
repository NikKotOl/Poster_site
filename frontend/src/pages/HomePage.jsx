import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { getPosters, getSections } from '../api.js'
import PosterCard from '../components/PosterCard.jsx'
import './HomePage.css'

const LIMIT = 20

export default function HomePage() {
    const [sections, setSections] = useState([])
    const [posters, setPosters] = useState([])
    const [searchText, setSearchText] = useState('')
    const [q, setQ] = useState('')
    const [sectionId, setSectionId] = useState(null)
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [hasMore, setHasMore] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        getSections()
            .then(setSections)
            .catch((err) => setError(err.message))
    }, [])

    useEffect(() => {
        let cancelled = false
        setLoading(true)
        setError('')
        getPosters({ q, section_id: sectionId, offset: 0, limit: LIMIT })
            .then((list) => {
                if (cancelled) return
                setPosters(list)
                setHasMore(list.length === LIMIT)
            })
            .catch((err) => {
                if (!cancelled) setError(err.message)
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => {
            cancelled = true
        }
    }, [q, sectionId])

    const applySearch = () => setQ(searchText)

    const loadMore = async () => {
        setLoadingMore(true)
        try {
            const list = await getPosters({
                q,
                section_id: sectionId,
                offset: posters.length,
                limit: LIMIT,
            })
            setPosters((prev) => [...prev, ...list])
            setHasMore(list.length === LIMIT)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoadingMore(false)
        }
    }

    return (
        <div className="home">
            <h1 className="home__title">
                Постерная
                <br />
                <span className="home__title-accent">Конференция 2027</span>
            </h1>
            <p className="home__subtitle">
                Загружайте научные постеры, знакомьтесь с работами
                <br />и обсуждайте публикации
            </p>

            <div className="home__filters">
                <div className="home__search">
                    <button
                        type="button"
                        className="home__search-btn"
                        onClick={applySearch}
                        aria-label="Найти"
                    >
                        <Search size={16} />
                    </button>
                    <input
                        className="input home__search-input"
                        placeholder="Поиск по публикациям, авторам или ключевым словам"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applySearch()}
                    />
                </div>
                <div className="home__chips">
                    <button
                        type="button"
                        className={`btn chip ${sectionId === null ? 'btn-accent' : 'chip-idle'}`}
                        onClick={() => setSectionId(null)}
                    >
                        Все
                    </button>
                    {sections.map((s) => (
                        <button
                            key={s.id}
                            type="button"
                            className={`btn chip ${sectionId === s.id ? 'btn-accent' : 'chip-idle'}`}
                            onClick={() => setSectionId(s.id)}
                        >
                            {s.title}
                        </button>
                    ))}
                </div>
            </div>

            <h2 className="home__heading">Последние публикации</h2>

            {loading && <p className="muted">Загружаем постеры…</p>}
            {!loading && error && <p className="error-text">{error}</p>}
            {!loading && !error && posters.length === 0 && <p className="muted">Ничего не найдено</p>}

            {!loading && posters.length > 0 && (
                <div className="home__grid">
                    {posters.map((p) => (
                        <PosterCard key={p.id} poster={p} sections={sections} />
                    ))}
                </div>
            )}

            {!loading && hasMore && (
                <div className="home__more">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={loadMore}
                        disabled={loadingMore}
                    >
                        {loadingMore ? 'Загрузка…' : 'Показать ещё'}
                    </button>
                </div>
            )}
        </div>
    )
}