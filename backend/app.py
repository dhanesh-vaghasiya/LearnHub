import os
from pathlib import Path

from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import inspect, text


db = SQLAlchemy()


def _sync_resource_schema():
    inspector = inspect(db.engine)
    if "resources" not in inspector.get_table_names():
        return

    columns = {column["name"] for column in inspector.get_columns("resources")}
    if "user_id" in columns:
        return

    with db.engine.begin() as connection:
        connection.execute(text("ALTER TABLE resources ADD COLUMN user_id INTEGER"))
        connection.execute(
            text(
                "ALTER TABLE resources "
                "ADD CONSTRAINT fk_resources_user_id "
                "FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE"
            )
        )
        connection.execute(text("CREATE INDEX IF NOT EXISTS ix_resources_user_id ON resources (user_id)"))


def createApp():
    app = Flask(__name__, static_folder="static")

    base_path = Path(__file__).resolve().parent
    upload_path = base_path / "static" / "uploads"
    image_path = base_path / "static" / "images"
    upload_path.mkdir(parents=True, exist_ok=True)
    image_path.mkdir(parents=True, exist_ok=True)

    app.config.update(
        SECRET_KEY=os.getenv("SECRET_KEY", "dev-resource-hub-key"),
        SQLALCHEMY_DATABASE_URI=os.getenv(
            "DATABASE_URL",
            "postgresql+psycopg2://postgres:12345@localhost:5432/learnhub",
        ),
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        SQLALCHEMY_ENGINE_OPTIONS={"pool_pre_ping": True},
        UPLOAD_FOLDER=str(upload_path),
        MAX_CONTENT_LENGTH=20 * 1024 * 1024,
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
    )

    db.init_app(app)
    CORS(
        app,
        resources={r"/api/*": {"origins": os.getenv("FRONTEND_ORIGIN", "http://127.0.0.1:5173")}},
        supports_credentials=True,
    )

    from backend.models import Resource, User  # noqa: F401
    from backend.routes import route

    route(app)

    with app.app_context():
        db.create_all()
        _sync_resource_schema()

    return app
