import { useNavigate } from 'react-router-dom'
import './InfoPage.css'

export default function ForbiddenPage() {
    const navigate = useNavigate()
    return (
        <div className="error-page">
            <div className="error-page__code">403</div>
            <h1 className="error-page__text">Нет доступа</h1>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
                На главную
            </button>
        </div>
    )
}