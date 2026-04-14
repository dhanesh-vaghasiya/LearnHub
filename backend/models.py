from datetime import datetime

from werkzeug.security import check_password_hash, generate_password_hash

from backend.app import db


DEFAULT_RESOURCE_IMAGE = "/static/images/resource-placeholder.svg"


class Resource(db.Model):
    __tablename__ = "resources"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, nullable=False)
    link = db.Column(db.String(500), nullable=False)
    type = db.Column(db.String(50), nullable=False)
    category = db.Column(db.String(80), nullable=False)
    image = db.Column(db.String(255), nullable=False, default=DEFAULT_RESOURCE_IMAGE)
    attachment = db.Column(db.String(255), nullable=True)
    attachment_name = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "description": self.description,
            "link": self.link,
            "type": self.type,
            "category": self.category,
            "image": self.image or DEFAULT_RESOURCE_IMAGE,
            "attachment": self.attachment,
            "attachment_name": self.attachment_name,
            "resource_url": self.link or self.attachment or "",
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Resource {self.title}>"


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), nullable=False, unique=True, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    resources = db.relationship("Resource", backref="owner", lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f"<User {self.email}>"
