import asyncio
import os
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO

import pymupdf
import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import event, update
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.core.config import settings
from app.core.database import get_async_session
from app.main import app
from app.models import Base, User, UserRole


@pytest.fixture(scope="module")
def api(tmp_path_factory):
    directory = tmp_path_factory.mktemp("posters")
    test_url = os.getenv("TEST_DATABASE_URL")
    if test_url and not make_url(test_url).database.startswith("test_"):
        pytest.fail("Для тестов нужна отдельная пустая база с префиксом test_")
    engine = create_async_engine(
        test_url or f"sqlite+aiosqlite:///{directory}/db.sqlite", poolclass=NullPool
    )
    if not test_url:

        @event.listens_for(engine.sync_engine, "connect")
        def enable_foreign_keys(connection, _):
            connection.execute("PRAGMA foreign_keys=ON")

    sessions = async_sessionmaker(engine, expire_on_commit=False)

    async def prepare():
        if not test_url:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)

    async def test_session():
        async with sessions() as session:
            yield session

    async def set_roles():
        async with sessions() as session:
            for role in (UserRole.ADMIN, UserRole.REVIEWER):
                await session.execute(
                    update(User).where(User.email == f"{role.value}@example.org").values(role=role)
                )
            await session.commit()

    asyncio.run(prepare())
    app.dependency_overrides[get_async_session] = test_session
    previous_dir = settings.UPLOAD_DIR
    settings.UPLOAD_DIR = directory / "uploads"
    try:
        with TestClient(app) as client:
            headers = {}
            for name in ("author", "reader", "reviewer", "admin"):
                login = {"email": f"{name}@example.org", "password": "test-password"}
                result = client.post("/auth/register", json={"full_name": name, **login})
                assert result.status_code == 201, result.text
                assert result.json()["role"] == "participant"
                assert "password_hash" not in result.json()
                token = client.post("/auth/login", json=login).json()["access_token"]
                headers[name] = {"Authorization": f"Bearer {token}"}
            asyncio.run(set_roles())
            section = client.post("/sections", headers=headers["admin"], json={"title": "Физика"})
            assert section.status_code == 201, section.text
            yield client, headers, section.json()["id"]
    finally:
        settings.UPLOAD_DIR = previous_dir
        app.dependency_overrides.clear()
        asyncio.run(engine.dispose())


def upload(api, filename="poster.png", data=None, role="author"):
    client, headers, section_id = api
    if data is None:
        image = BytesIO()
        Image.new("RGB", (20, 10), "green").save(image, "PNG")
        data = image.getvalue()
    return client.post(
        "/posters",
        headers=headers[role],
        data={
            "title": "Исследование",
            "authors": "Иванов И.И.",
            "abstract": "Аннотация",
            "keywords": "Optics",
            "section_id": section_id,
        },
        files={"file": (filename, data)},
    )


def test_auth(api):
    client, headers, _ = api
    assert client.get("/auth/me").status_code == 401
    assert client.get("/auth/me", headers={"Authorization": "Bearer bad"}).status_code == 401
    assert client.get("/auth/me", headers=headers["admin"]).json()["role"] == "admin"
    login = {"email": "AUTHOR@example.org", "password": "wrong-password"}
    assert client.post("/auth/login", json=login).status_code == 401
    data = {"full_name": "User", **login}
    assert client.post("/auth/register", json=data).status_code == 409
    assert client.post("/auth/register", json={**data, "role": "admin"}).status_code == 422
    assert client.get("/reviews/pending", headers=headers["author"]).status_code == 403
    assert client.get("/docs").status_code == 200
    assert len(client.get("/openapi.json").json()["paths"]) >= 15


def test_publish_and_comment(api):
    client, headers, section_id = api
    author, reader, reviewer, admin = (
        headers[k] for k in ("author", "reader", "reviewer", "admin")
    )
    response = upload(api)
    assert response.status_code == 201, response.text
    poster = response.json()
    path = f"/posters/{poster['id']}"
    assert poster["status"] == "pending"
    assert poster in client.get("/posters/my", headers=author).json()
    assert poster in client.get("/reviews/pending", headers=reviewer).json()
    assert poster not in client.get("/posters").json()
    for url in (path, poster["file_url"], poster["preview_url"]):
        assert client.get(url).status_code == 404
        assert client.get(url, headers=reader).status_code == 404
        assert client.get(url, headers=reviewer).status_code == 200
        assert client.get(url, headers=author).status_code == 200
    comments = path + "/comments"
    assert client.post(comments, headers=reader, json={"content": "Hi"}).status_code == 404
    decision = {"comment": "Всё хорошо", "decision": "approved"}
    assert client.post(path + "/review", headers=author, json=decision).status_code == 403
    review = client.post(path + "/review", headers=reviewer, json=decision)
    assert review.status_code == 201, review.text
    assert client.post(path + "/review", headers=admin, json=decision).status_code == 409
    assert client.get(path + "/review", headers=author).json() == review.json()
    assert client.get(path + "/review", headers=reader).status_code == 403
    assert client.get(path + "/review").status_code == 401
    assert review.json() in client.get("/reviews/history", headers=admin).json()
    published = client.get(path).json()
    assert published["status"] == "approved"
    assert (
        published in client.get("/posters", params={"q": "optics", "section_id": section_id}).json()
    )
    assert published not in client.get("/posters", params={"section_id": section_id + 999}).json()
    assert client.get(poster["file_url"]).headers["content-type"] == "image/png"
    assert Image.open(BytesIO(client.get(poster["preview_url"]).content)).format == "JPEG"
    assert client.post(comments, json={"content": "Hi"}).status_code == 401
    comment = client.post(comments, headers=reader, json={"content": "Интересно!"}).json()
    assert comment["full_name"] == "reader"
    assert client.get(comments).json() == [comment]
    delete = f"/comments/{comment['id']}"
    assert client.delete(delete, headers=reader).status_code == 403
    assert client.delete(delete, headers=admin).status_code == 204
    assert client.delete(f"/sections/{section_id}", headers=admin).status_code == 409


def test_pdf_rejection(api):
    client, headers, _ = api
    with pymupdf.open() as pdf:
        pdf.new_page().insert_text((10, 30), "Page 1")
        pdf.new_page()
        response = upload(api, "abc.pdf", pdf.tobytes())
    assert response.status_code == 201, response.text
    poster = response.json()
    result = client.get(poster["preview_url"], headers=headers["author"])
    assert Image.open(BytesIO(result.content)).format == "JPEG"
    decision = {"comment": "Исправить", "decision": "rejected"}
    url = f"/posters/{poster['id']}/review"
    assert client.post(url, headers=headers["reviewer"], json=decision).status_code == 201
    assert client.get(poster["file_url"]).status_code == 404
    assert client.get(poster["file_url"], headers=headers["author"]).content.startswith(b"%PDF")
    assert client.get(url, headers=headers["author"]).json()["decision"] == "rejected"


def test_invalid_files_and_self_review(api):
    client, headers, _ = api
    assert upload(api, "bad.png", b"bad").status_code == 422
    assert upload(api, "bad.pdf", b"bad").status_code == 422
    assert upload(api, "bad.exe").status_code == 415
    assert upload(api, "bad.png", b"x" * (20 * 1024 * 1024 + 1)).status_code == 413
    assert upload(api, role="reviewer").status_code == 403
    image = BytesIO()
    Image.new("RGB", (30, 50)).save(image, "JPEG")
    result = upload(api, "abc.jpeg", image.getvalue(), "admin").json()
    assert result["file_format"] == "jpg"
    decision = {"comment": "OK", "decision": "approved"}
    url = f"/posters/{result['id']}/review"
    assert client.post(url, headers=headers["admin"], json=decision).status_code == 403


def test_manage_sections(api):
    client, headers, _ = api
    data = {"title": "Новая секция"}
    assert client.post("/sections", headers=headers["author"], json=data).status_code == 403
    admin = headers["admin"]
    created = client.post("/sections", headers=admin, json=data).json()
    assert created in client.get("/sections").json()
    assert client.post("/sections", headers=admin, json=data).status_code == 409
    url = f"/sections/{created['id']}"
    assert client.patch(url, headers=admin, json={"title": "Другая"}).json()["title"] == "Другая"
    assert client.delete(url, headers=admin).status_code == 204


@pytest.mark.skipif(
    not os.getenv("TEST_DATABASE_URL"), reason="Блокировки строк нужны только в PostgreSQL"
)
def test_concurrent_reviews(api):
    client, headers, _ = api
    poster = upload(api).json()
    url = f"/posters/{poster['id']}/review"

    def review(role):
        data = {"comment": "OK", "decision": "approved"}
        return client.post(url, headers=headers[role], json=data).status_code

    with ThreadPoolExecutor(max_workers=2) as pool:
        assert sorted(pool.map(review, ("reviewer", "admin"))) == [201, 409]
