import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, CloudUpload, X } from 'lucide-react'
import { createPoster, getSections } from '../api.js'
import './UploadPage.css'

const ALLOWED = ['png', 'jpg', 'jpeg', 'pdf']
const MAX_SIZE = 50 * 1024 * 1024

export default function UploadPage() {
    const navigate = useNavigate()
    const fileInput = useRef(null)
    const authorKey = useRef(1)

    const [step, setStep] = useState(1)
    const [file, setFile] = useState(null)
    const [fileError, setFileError] = useState(null)
    const [dragOver, setDragOver] = useState(false)

    const [sections, setSections] = useState([])
    const [title, setTitle] = useState('')
    const [authors, setAuthors] = useState([{ key: 0, value: '' }])
    const [affiliation, setAffiliation] = useState('')
    const [sectionId, setSectionId] = useState('')
    const [abstract, setAbstract] = useState('')
    const [errors, setErrors] = useState({})
    const [sending, setSending] = useState(false)
    const [sendError, setSendError] = useState('')

    useEffect(() => {
        getSections()
            .then(setSections)
            .catch((err) => setSendError(err.message))
    }, [])

    const pickFile = (f) => {
        if (!f) return
        const ext = f.name.split('.').pop().toLowerCase()
        if (!ALLOWED.includes(ext)) {
            setFileError({ title: 'Неверный формат файла', hint: 'Допустимые форматы: PNG, JPG, PDF' })
            return
        }
        if (f.size > MAX_SIZE) {
            setFileError({ title: 'Файл больше 50 МБ', hint: '' })
            return
        }
        setFileError(null)
        setFile(f)
        setStep(2)
    }

    const onInputChange = (e) => {
        pickFile(e.target.files[0])
        e.target.value = ''
    }

    const onDrop = (e) => {
        e.preventDefault()
        setDragOver(false)
        pickFile(e.dataTransfer.files[0])
    }

    const setAuthor = (key, value) =>
        setAuthors((prev) => prev.map((a) => (a.key === key ? { ...a, value } : a)))
    const addAuthor = () =>
        setAuthors((prev) => [...prev, { key: authorKey.current++, value: '' }])
    const removeAuthor = (key) => setAuthors((prev) => prev.filter((a) => a.key !== key))

    const cancel = () => {
        setFile(null)
        setSendError('')
        setStep(1)
    }

    const submit = async () => {
        const authorList = authors.map((a) => a.value.trim()).filter(Boolean)
        const next = {}
        if (!title.trim()) next.title = 'Введите название'
        if (authorList.length === 0) next.authors = 'Укажите хотя бы одного автора'
        if (!sectionId) next.section = 'Выберите раздел'
        if (!abstract.trim()) next.abstract = 'Введите аннотацию'
        setErrors(next)
        if (Object.keys(next).length > 0) return

        setSending(true)
        setSendError('')
        try {
            await createPoster({
                file,
                title: title.trim(),
                authors: authorList.join(', '),
                section_id: Number(sectionId),
                abstract: abstract.trim(),
                affiliation: affiliation.trim(),
            })
            setStep(3)
        } catch (err) {
            setSendError(err.message)
        } finally {
            setSending(false)
        }
    }

    return (
        <div className="upload-page">
            {step === 1 && (
                <>
                    <Link to="/my" className="upload-page__back">
                        <ArrowLeft size={16} />
                        Назад к моим публикациям
                    </Link>
                    <h1 className="upload-page__title">Загрузите файлы</h1>
                    <div
                        className={`dropzone${fileError ? ' dropzone--error' : ''}${dragOver ? ' dropzone--over' : ''}`}
                        onClick={() => fileInput.current.click()}
                        onDragOver={(e) => {
                            e.preventDefault()
                            setDragOver(true)
                        }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={onDrop}
                    >
                        <input
                            ref={fileInput}
                            type="file"
                            accept=".png,.jpg,.jpeg,.pdf"
                            hidden
                            onChange={onInputChange}
                        />
                        {fileError ? (
                            <>
                                <div className="dropzone__icon dropzone__icon--error">!</div>
                                <div className="dropzone__text">{fileError.title}</div>
                                {fileError.hint && <div className="dropzone__hint dropzone__hint--error">{fileError.hint}</div>}
                            </>
                        ) : (
                            <>
                                <div className="dropzone__icon">
                                    <CloudUpload size={44} />
                                </div>
                                <div className="dropzone__text">Перетащите файл сюда или нажмите для выбора</div>
                                <div className="dropzone__hint">PNG, JPG, PDF, до 50 МБ</div>
                            </>
                        )}
                    </div>
                </>
            )}

            {step === 2 && (
                <div className="card upload-card">
                    <h1 className="upload-card__title">Заполните данные о публикации</h1>

                    <div className="field">
                        <label>Название</label>
                        <input
                            className="input"
                            placeholder="Введите название"
                            maxLength={300}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                        {errors.title && <div className="error-text">{errors.title}</div>}
                    </div>

                    <div className="upload-card__row">
                        <div className="field">
                            <label>Автор</label>
                            {authors.map((a, i) => (
                                <div key={a.key} className="author-row">
                                    <input
                                        className="input"
                                        placeholder="Фамилия Имя"
                                        value={a.value}
                                        onChange={(e) => setAuthor(a.key, e.target.value)}
                                    />
                                    {i > 0 && (
                                        <button
                                            type="button"
                                            className="author-row__remove"
                                            onClick={() => removeAuthor(a.key)}
                                            aria-label="Удалить автора"
                                        >
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                            {errors.authors && <div className="error-text">{errors.authors}</div>}
                            <button type="button" className="link-btn" onClick={addAuthor}>
                                + добавить автора
                            </button>
                        </div>
                        <div className="field">
                            <label>Организация</label>
                            <input
                                className="input"
                                placeholder="Название организации"
                                maxLength={255}
                                value={affiliation}
                                onChange={(e) => setAffiliation(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="field">
                        <label>Раздел</label>
                        <select
                            className="input"
                            value={sectionId}
                            onChange={(e) => setSectionId(e.target.value)}
                        >
                            <option value="">Выберите раздел</option>
                            {sections.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.title}
                                </option>
                            ))}
                        </select>
                        {errors.section && <div className="error-text">{errors.section}</div>}
                    </div>

                    <div className="field">
                        <label>Краткая аннотация</label>
                        <textarea
                            className="textarea"
                            placeholder="Напишите 2-3 предложения о вашей публикации"
                            value={abstract}
                            onChange={(e) => setAbstract(e.target.value)}
                        />
                        {errors.abstract && <div className="error-text">{errors.abstract}</div>}
                    </div>

                    <div className="upload-card__buttons">
                        <button type="button" className="btn upload-card__cancel" onClick={cancel} disabled={sending}>
                            Отмена
                        </button>
                        <button type="button" className="btn btn-primary" onClick={submit} disabled={sending}>
                            {sending ? 'Отправка…' : 'Отправить'}
                        </button>
                    </div>
                    {sendError && <div className="error-text upload-card__error">{sendError}</div>}
                </div>
            )}

            {step === 3 && (
                <div className="card upload-card upload-done">
                    <div className="upload-done__circle">
                        <Check size={64} strokeWidth={3} />
                    </div>
                    <h1 className="upload-done__title">Готово!</h1>
                    <p className="upload-done__text">Ваша публикация передана на рассмотрение</p>
                    <button type="button" className="btn btn-primary" onClick={() => navigate('/my')}>
                        Продолжить
                    </button>
                </div>
            )}
        </div>
    )
}