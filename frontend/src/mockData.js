let users = [
    {
        id: 1,
        full_name: 'Иванова Анна Петровна',
        email: 'anna@example.ru',
        password: '12345678',
        role: 'participant',
    },
];

let sections = [
    { id: 1, title: 'Биология', description: 'Биология и экология' },
    { id: 2, title: 'Физика', description: 'Физика и оптика' },
    { id: 3, title: 'Информатика', description: 'Информатика и анализ данных' },
    { id: 4, title: 'Химия', description: 'Химия и материалы' },
];

let posters = [
    {
        id: 1,
        title: 'Нейросети в анализе медицинских изображений',
        uploader_id: 2,
        authors: 'Петров И. С., Волков А. И.',
        affiliation: 'МГУ',
        section_id: 3,
        abstract: 'Исследование методов сегментации снимков с использованием свёрточных сетей.',
        keywords: 'нейросети, медицина, компьютерное зрение',
        file_format: 'pdf',
        status: 'approved',
        created_at: '2026-12-01T10:00:00Z',
        file_url: '/posters/1/file',
        preview_url: '/mock/1.jpg',
    },
    {
        id: 2,
        title: 'Квантовые точки для фотовольтаики',
        uploader_id: 3,
        authors: 'Смирнова Е. А.',
        affiliation: 'СПбГУ',
        section_id: 2,
        abstract: 'Анализ эффективности солнечных ячеек на основе полупроводниковых нанокристаллов.',
        keywords: 'квантовые точки, энергетика, физика',
        file_format: 'png',
        status: 'approved',
        created_at: '2026-12-02T12:00:00Z',
        file_url: '/posters/2/file',
        preview_url: '/mock/2.jpg',
    },
    {
        id: 3,
        title: 'Экологический мониторинг городских почв',
        uploader_id: 4,
        authors: 'Соколов Д. В., Орлова К. М.',
        affiliation: 'КФУ',
        section_id: 1,
        abstract: 'Оценка содержания тяжёлых металлов в пробах из разных районов города.',
        keywords: 'экология, почва, мониторинг',
        file_format: 'jpg',
        status: 'approved',
        created_at: '2026-12-03T14:30:00Z',
        file_url: '/posters/3/file',
        preview_url: '/mock/3.jpg',
    },
    {
        id: 4,
        title: 'Синтез катализаторов на основе оксидов металлов',
        uploader_id: 5,
        authors: 'Морозов П. Н.',
        affiliation: 'ТГУ',
        section_id: 4,
        abstract: 'Изучение каталитической активности при окислении органических соединений.',
        keywords: 'катализ, синтез, химия',
        file_format: 'pdf',
        status: 'approved',
        created_at: '2026-12-04T09:15:00Z',
        file_url: '/posters/4/file',
        preview_url: '/mock/4.jpg',
    },
    {
        id: 5,
        title: 'Распределённое хранение научных датасетов',
        uploader_id: 6,
        authors: 'Лебедева М. А.',
        affiliation: 'ИТМО',
        section_id: 3,
        abstract: 'Сравнение подходов к репликации и проверке целостности больших наборов данных.',
        keywords: 'данные, распределённые системы',
        file_format: 'png',
        status: 'approved',
        created_at: '2026-12-05T16:45:00Z',
        file_url: '/posters/5/file',
        preview_url: '/mock/1.jpg',
    },
    {
        id: 6,
        title: 'Влияние освещённости на рост микроводорослей',
        uploader_id: 1,
        authors: 'Иванова А. П.',
        affiliation: 'МГУ',
        section_id: 1,
        abstract: 'Экспериментальная оценка биомассы при разных спектрах подсветки.',
        keywords: 'биология, водоросли',
        file_format: 'pdf',
        status: 'pending',
        created_at: '2026-12-10T11:00:00Z',
        file_url: '/posters/6/file',
        preview_url: null,
    },
    {
        id: 7,
        title: 'Моделирование теплообмена в микроканалах',
        uploader_id: 1,
        authors: 'Иванова А. П., Петров И. С.',
        affiliation: 'МГУ',
        section_id: 2,
        abstract: 'Численный расчёт температурных полей в охлаждающих элементах.',
        keywords: 'теплообмен, моделирование',
        file_format: 'png',
        status: 'pending',
        created_at: '2026-12-11T13:20:00Z',
        file_url: '/posters/7/file',
        preview_url: null,
    },
    {
        id: 8,
        title: 'Сорбция красителей биополимерными плёнками',
        uploader_id: 1,
        authors: 'Иванова А. П.',
        affiliation: 'МГУ',
        section_id: 4,
        abstract: 'Предварительные данные по очистке водных растворов.',
        keywords: 'сорбция, полимеры',
        file_format: 'jpg',
        status: 'rejected',
        created_at: '2026-12-08T15:00:00Z',
        file_url: '/posters/8/file',
        preview_url: null,
    },
];

let comments = [
    {
        id: 1,
        poster_id: 1,
        user_id: 2,
        full_name: 'Петров Иван Сергеевич',
        content: 'Хорошая структура постера, графики читаются отлично.',
        created_at: '2026-12-06T10:30:00Z',
    },
    {
        id: 2,
        poster_id: 1,
        user_id: 3,
        full_name: 'Смирнова Елена Алексеевна',
        content: 'Подскажите, на каком объёме выборки проводилось обучение?',
        created_at: '2026-12-06T12:10:00Z',
    },
];

function makeError(message, status) {
    const err = new Error(message);
    err.status = status;
    return err;
}

function getAuthUser() {
    const token = localStorage.getItem('token');
    if (!token || !token.startsWith('mock_token_')) return null;
    const id = Number(token.replace('mock_token_', ''));
    return users.find((u) => u.id === id) || null;
}

export const mock = {
    async register({ full_name, email, password }) {
        const cleanEmail = email.trim().toLowerCase();
        if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
            throw makeError('Этот email уже зарегистрирован', 409);
        }
        const created = {
            id: users.length + 1,
            full_name: full_name.trim(),
            email: cleanEmail,
            password,
            role: 'participant',
        };
        users = [...users, created];
        const { password: _, ...userOut } = created;
        return userOut;
    },

    async login({ email, password }) {
        const cleanEmail = email.trim().toLowerCase();
        const found = users.find(
            (u) => u.email.toLowerCase() === cleanEmail && u.password === password
        );
        if (!found) {
            throw makeError('Неверный email или пароль', 401);
        }
        const access_token = `mock_token_${found.id}`;
        localStorage.setItem('token', access_token);
        return { access_token, token_type: 'bearer' };
    },

    async getMe() {
        const current = getAuthUser();
        if (!current) {
            throw makeError('Не авторизован', 401);
        }
        const { password: _, ...userOut } = current;
        return userOut;
    },

    async getSections() {
        return [...sections];
    },

    async getPosters({ q, section_id, offset = 0, limit = 20 } = {}) {
        let list = posters.filter((p) => p.status === 'approved');
        if (section_id !== undefined && section_id !== null && section_id !== '') {
            list = list.filter((p) => p.section_id === Number(section_id));
        }
        const query = (q || '').trim().toLowerCase();
        if (query) {
            list = list.filter(
                (p) =>
                    p.title.toLowerCase().includes(query) ||
                    p.authors.toLowerCase().includes(query) ||
                    (p.keywords && p.keywords.toLowerCase().includes(query))
            );
        }
        return list.slice(offset, offset + limit);
    },

    async getMyPosters() {
        const current = getAuthUser();
        if (!current) {
            throw makeError('Не авторизован', 401);
        }
        return posters.filter((p) => p.uploader_id === current.id);
    },

    async getPoster(id) {
        const poster = posters.find((p) => p.id === Number(id));
        const current = getAuthUser();
        if (!poster) {
            throw makeError('Постер не найден', 404);
        }
        if (poster.status !== 'approved' && (!current || poster.uploader_id !== current.id)) {
            throw makeError('Постер не найден', 404);
        }
        return { ...poster };
    },

    async createPoster({ file, title, authors, section_id, abstract, affiliation }) {
        const current = getAuthUser();
        if (!current) {
            throw makeError('Не авторизован', 401);
        }
        if (current.role === 'reviewer') {
            throw makeError('Рецензент не может загружать постеры', 403);
        }
        const ext = file?.name?.split('.').pop()?.toLowerCase() || 'pdf';
        const file_format = ext === 'jpeg' ? 'jpg' : ext;
        const nextId = posters.length ? Math.max(...posters.map((p) => p.id)) + 1 : 1;
        const item = {
            id: nextId,
            title: title.trim(),
            uploader_id: current.id,
            authors: authors.trim(),
            affiliation: affiliation && affiliation.trim() ? affiliation.trim() : null,
            section_id: Number(section_id),
            abstract: abstract.trim(),
            keywords: null,
            file_format,
            status: 'pending',
            created_at: new Date().toISOString(),
            file_url: `/posters/${nextId}/file`,
            preview_url: null,
        };
        posters = [item, ...posters];
        return { ...item };
    },

    async getComments(posterId) {
        return comments.filter((c) => c.poster_id === Number(posterId));
    },

    async createComment(posterId, content) {
        const current = getAuthUser();
        if (!current) {
            throw makeError('Не авторизован', 401);
        }
        const nextId = comments.length ? Math.max(...comments.map((c) => c.id)) + 1 : 1;
        const item = {
            id: nextId,
            poster_id: Number(posterId),
            user_id: current.id,
            full_name: current.full_name,
            content: content.trim(),
            created_at: new Date().toISOString(),
        };
        comments = [...comments, item];
        return { ...item };
    },
};