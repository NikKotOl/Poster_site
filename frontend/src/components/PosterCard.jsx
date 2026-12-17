import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { assetUrl } from '../api.js'

export default function PosterCard({ poster, sections }) {
    const section = sections.find((s) => s.id === poster.section_id)
    const preview = assetUrl(poster.preview_url)

    return (
        <Link to={`/posters/${poster.id}`} className="card poster-card">
            {preview ? (
                <img className="poster-card__preview" src={preview} alt="" />
            ) : (
                <div className="poster-card__preview poster-card__preview--empty" />
            )}
            <div className="poster-card__body">
                <h3 className="poster-card__title">{poster.title}</h3>
                <div className="poster-card__authors">{poster.authors}</div>
                <div className="poster-card__footer">
                    {section && <span className="poster-card__section">{section.title}</span>}
                    <span className="poster-card__comments">
                        <MessageCircle size={14} />
                        Комментарии
                    </span>
                </div>
            </div>
        </Link>
    )
}