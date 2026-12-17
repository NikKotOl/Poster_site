import { mock } from './mockData';

export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
export const USE_MOCK = true;
export const assetUrl = (p) => (!p ? null : p.startsWith('/mock/') ? p : API_URL + p);

async function request(path, { method = 'GET', body, form } = {}) {
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let payload;
    if (form) {
        payload = form;
    } else if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        payload = JSON.stringify(body);
    }

    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: payload,
    });

    if (!res.ok) {
        let message = 'Ошибка запроса';
        try {
            const data = await res.json();
            if (Array.isArray(data?.detail)) {
                message = 'Проверьте заполнение полей';
            } else if (typeof data?.detail === 'string') {
                message = data.detail;
            }
        } catch {
            // тело ответа не в формате JSON
        }
        const err = new Error(message);
        err.status = res.status;
        throw err;
    }

    if (res.status === 204) return null;
    return res.json();
}

export async function register({ full_name, email, password }) {
    if (USE_MOCK) return mock.register({ full_name, email, password });
    return request('/auth/register', {
        method: 'POST',
        body: { full_name, email, password },
    });
}

export async function login({ email, password }) {
    if (USE_MOCK) return mock.login({ email, password });
    const data = await request('/auth/login', {
        method: 'POST',
        body: { email, password },
    });
    localStorage.setItem('token', data.access_token);
    return data;
}

export async function getMe() {
    if (USE_MOCK) return mock.getMe();
    return request('/auth/me');
}

export function logout() {
    localStorage.removeItem('token');
}

export async function getSections() {
    if (USE_MOCK) return mock.getSections();
    return request('/sections');
}

export async function getPosters({ q, section_id, offset = 0, limit = 20 } = {}) {
    if (USE_MOCK) return mock.getPosters({ q, section_id, offset, limit });
    const params = new URLSearchParams();
    const trimmed = (q || '').trim();
    if (trimmed) params.set('q', trimmed);
    if (section_id !== undefined && section_id !== null && section_id !== '') {
        params.set('section_id', String(section_id));
    }
    params.set('offset', String(offset));
    params.set('limit', String(limit));
    return request(`/posters?${params.toString()}`);
}

export async function getMyPosters() {
    if (USE_MOCK) return mock.getMyPosters();
    return request('/posters/my');
}

export async function getPoster(id) {
    if (USE_MOCK) return mock.getPoster(id);
    return request(`/posters/${id}`);
}

export async function createPoster({ file, title, authors, section_id, abstract, affiliation }) {
    if (USE_MOCK) {
        return mock.createPoster({ file, title, authors, section_id, abstract, affiliation });
    }
    const form = new FormData();
    form.append('file', file);
    form.append('title', title);
    form.append('authors', authors);
    form.append('section_id', String(section_id));
    form.append('abstract', abstract);
    if (affiliation && affiliation.trim()) {
        form.append('affiliation', affiliation.trim());
    }
    return request('/posters', { method: 'POST', form });
}

export async function getComments(posterId) {
    if (USE_MOCK) return mock.getComments(posterId);
    return request(`/posters/${posterId}/comments`);
}

export async function createComment(posterId, content) {
    if (USE_MOCK) return mock.createComment(posterId, content);
    return request(`/posters/${posterId}/comments`, {
        method: 'POST',
        body: { content },
    });
}