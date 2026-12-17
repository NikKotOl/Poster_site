import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, Layers, MessageCircle, User } from 'lucide-react'
import { assetUrl, createComment, getComments, getPoster, getSections } from '../api.js'
import { useAuth } from '../auth.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import './PosterPage.css'

export default function PosterPage() {
    const { id } = useParams()
    const location = useLocation()
    const { user } = useAuth()

    const [poster, setPoster] = useState(null)
    const [sections, setSections] = useState([])
    const [comments, setComments] = useState([])
    const [loading, setLoading] = useState(true)
    const [notFound, setNotFound] = useState(false)
    const [error, setError] = useState('')

    const [formOpen, setFormOpen] = useState(false)
    const [text, setText] = useState('')
    const [sending, setSending] = useState(false)
    const [sendError, setSendError] = useState('')

    useEffect(() => {
        let cancelled = false
        setLoading(true)
        setNotFound(false)
        setError('')
        Promise.all([getPoster(id), getSections(), getComments(id)])
            .then(([p, s, c]) => {
                if (cancelled) return
                setPoster(p)
                setSections(s)
                setComments(c)
            })
            .catch((err) => {
                if (cancelled) return
                if (err.status === 404) setNotFound(true)
                else setError(err.message)
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => {
            cancelled = true
        }
    }, [id])

    const submitComment = async () => {
        const content = text.trim()
        if (!content) return
        setSending(true)
        setSendError('')
        try {
            const created = await createComment(id, content)
            setComments((prev) => [...prev, created])
            setText('')
        } catch (err) {
            setSendError(err.message)
        } finally {
            setSending(false)
        }
    }

    if (notFound) return <NotFoundPage />
    if (loading) return <p className="muted poster-page__status">Загрузка…</p>
    if (error) return <p className="error-text poster-page__status">{error}</p>

    const section = sections.find((s) => s.id === poster.section_id)
    const preview = assetUrl(poster.preview_url)

    return (
        <div className="poster-page">
            <Link to="/" className="poster-page__back">
                <ArrowLeft size={18} />
                Назад к публикациям
            </Link>

            <div className="poster-page__grid">
                <div className="card poster-page__preview-card">
                    {preview ? (
                        <img className="poster-page__preview" src={preview} alt="" />
                    ) : (
                        <div className="poster-page__preview poster-page__preview--empty" />
                    )}
                </div>

                <div className="card poster-page__info">
                    <h1 className="page-title">{poster.title}</h1>
                    <div className="poster-page__meta">
                        <User size={16} />
                        {poster.authors}
                    </div>
                    {poster.affiliation && <div className="poster-page__meta muted">{poster.affiliation}</div>}
                    {section && (
                        <div className="poster-page__meta">
                            <Layers size={16} />
                            {section.title}
                        </div>
                    )}
                    <div className="poster-page__meta muted">
                        {new Date(poster.created_at).toLocaleDateString('ru-RU')}
                    </div>

                    <h3 className="poster-page__subtitle">Аннотация</h3>
                    <p className="poster-page__abstract">{poster.abstract}</p>

                    {poster.keywords && (
                        <p className="poster-page__keywords">
                            <b>Ключевые слова:</b> {poster.keywords}
                        </p>
                    )}

                    <div className="poster-page__actions">
                        <a
                            className="btn btn-accent"
                            href={assetUrl(poster.file_url)}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Скачать {poster.file_format.toUpperCase()}
                        </a>
                        {user ? (
                            <button type="button" className="btn btn-primary" onClick={() => setFormOpen(true)}>
                                <MessageCircle size={14} /> Оставить комментарий
                            </button>
                        ) : (
                            <Link
                                to="/login"
                                state={{ from: location.pathname }}
                                className="btn btn-primary"
                            >
                                <MessageCircle size={14} /> Оставить комментарий
                            </Link>
                        )}
                    </div>
                </div>

                <div className="card poster-page__comments">
                    <h2 className="poster-page__comments-title">Комментарии ({comments.length})</h2>

                    {comments.length === 0 && <p className="muted">Комментариев пока нет</p>}
                    {comments.map((c) => (
                        <div key={c.id} className="comment">
                            <div className="comment__avatar">
                                <User size={18} />
                            </div>
                            <div>
                                <div className="comment__head">
                                    <b>{c.full_name}</b>
                                    <span className="muted">
                                        {new Date(c.created_at).toLocaleString('ru-RU', {
                                            dateStyle: 'short',
                                            timeStyle: 'short',
                                        })}
                                    </span>
                                </div>
                                <div className="comment__text">{c.content}</div>
                            </div>
                        </div>
                    ))}

                    {user && formOpen && (
                        <div className="comment-form">
                            <textarea
                                className="textarea"
                                placeholder="Ваш комментарий"
                                maxLength={2000}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                            />
                            {sendError && <div className="error-text">{sendError}</div>}
                            <button
                                type="button"
                                className="btn btn-accent"
                                onClick={submitComment}
                                disabled={sending}
                            >
                                {sending ? 'Отправка…' : 'Отправить'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}