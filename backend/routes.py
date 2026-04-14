import os
from pathlib import Path
from uuid import uuid4

from flask import current_app, flash, jsonify, redirect, request, session
from sqlalchemy import or_
from werkzeug.utils import secure_filename

from backend.app import db
from backend.models import DEFAULT_RESOURCE_IMAGE, Resource, User


IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"}
ATTACHMENT_EXTENSIONS = {
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".svg",
    ".pdf",
    ".doc",
    ".docx",
    ".ppt",
    ".pptx",
    ".txt",
    ".md",
    ".csv",
    ".zip",
    ".rar",
}


def route(app):
    app.secret_key = app.config.get("SECRET_KEY", "dev-resource-hub-key")
    frontend_url = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173").rstrip("/")

    def wants_json():
        return (
            request.path.startswith("/api/")
            or request.is_json
            or request.headers.get("X-Requested-With") == "XMLHttpRequest"
            or request.accept_mimetypes.best == "application/json"
        )

    def clean_text(value, default=""):
        if value is None:
            return default
        return str(value).strip()

    def get_current_user():
        user_id = session.get("user_id")
        if not user_id:
            return None

        return db.session.get(User, user_id)

    def save_uploaded_file(file_storage, subfolder, allowed_extensions, default_value=None):
        if not file_storage or file_storage.filename == "":
            return default_value

        filename = secure_filename(file_storage.filename)
        suffix = Path(filename).suffix.lower()
        if allowed_extensions and suffix not in allowed_extensions:
            raise ValueError("Unsupported file type")

        stem = Path(filename).stem or "upload"
        stored_name = f"{stem}-{uuid4().hex[:8]}{suffix}"
        static_root = Path(current_app.static_folder or current_app.root_path)
        destination_dir = static_root / "uploads" / subfolder
        destination_dir.mkdir(parents=True, exist_ok=True)
        destination_path = destination_dir / stored_name
        file_storage.save(destination_path)
        return f"/static/uploads/{subfolder}/{stored_name}"

    def remove_static_file(url_path):
        if not url_path or not isinstance(url_path, str):
            return
        if url_path == DEFAULT_RESOURCE_IMAGE:
            return
        if url_path.startswith("http://") or url_path.startswith("https://"):
            return
        if not url_path.startswith("/static/"):
            return

        relative_path = url_path.removeprefix("/static/")
        static_root = Path(current_app.static_folder or current_app.root_path)
        file_path = static_root / relative_path
        if file_path.exists() and file_path.is_file():
            file_path.unlink()

    def serialize_resource(resource):
        return resource.to_dict()

    def query_resources():
        current_user = get_current_user()
        if not current_user:
            return []

        query = Resource.query.filter_by(user_id=current_user.id)
        search = clean_text(request.args.get("q"))
        category = clean_text(request.args.get("category"))
        resource_type = clean_text(request.args.get("type"))

        if search:
            pattern = f"%{search}%"
            query = query.filter(
                or_(
                    Resource.title.ilike(pattern),
                    Resource.description.ilike(pattern),
                    Resource.category.ilike(pattern),
                    Resource.type.ilike(pattern),
                    Resource.link.ilike(pattern),
                    Resource.attachment_name.ilike(pattern),
                )
            )

        if category:
            query = query.filter(Resource.category.ilike(category))

        if resource_type:
            query = query.filter(Resource.type.ilike(resource_type))

        return query.order_by(Resource.created_at.desc(), Resource.id.desc()).all()

    def create_resource_from_request():
        current_user = get_current_user()
        if not current_user:
            raise PermissionError("Login required to upload resources")

        if request.is_json:
            payload = request.get_json(silent=True) or {}
            title = clean_text(payload.get("title"))
            description = clean_text(payload.get("description"))
            link = clean_text(payload.get("link"))
            resource_type = clean_text(payload.get("type"), "Free")
            category = clean_text(payload.get("category"), "General")
            image_path = clean_text(payload.get("image"), DEFAULT_RESOURCE_IMAGE)
            attachment_path = clean_text(payload.get("attachment")) or None
            attachment_name = clean_text(payload.get("attachment_name")) or None
        else:
            title = clean_text(request.form.get("title"))
            description = clean_text(request.form.get("description"))
            link = clean_text(request.form.get("link"))
            resource_type = clean_text(request.form.get("type"), "Free")
            category = clean_text(request.form.get("category"), "General")
            image_path = save_uploaded_file(
                request.files.get("image"),
                "images",
                IMAGE_EXTENSIONS,
                DEFAULT_RESOURCE_IMAGE,
            )
            attachment_file = request.files.get("attachment")
            attachment_path = save_uploaded_file(
                attachment_file,
                "files",
                ATTACHMENT_EXTENSIONS,
            )
            attachment_name = attachment_file.filename if attachment_file and attachment_file.filename else None

        if not title:
            raise ValueError("Title is required")
        if not description:
            raise ValueError("Description is required")
        if not category:
            raise ValueError("Category is required")
        if not resource_type:
            resource_type = "Free"

        if not link and not attachment_path:
            raise ValueError("Provide a learning link or upload a file")

        if not link and attachment_path:
            link = attachment_path

        resource = Resource()
        resource.title = title
        resource.description = description
        resource.link = link
        resource.type = resource_type
        resource.category = category
        resource.image = image_path or DEFAULT_RESOURCE_IMAGE
        resource.attachment = attachment_path
        resource.attachment_name = attachment_name
        resource.user_id = current_user.id
        db.session.add(resource)
        db.session.commit()
        return resource

    def current_user_payload():
        current_user = get_current_user()
        if not current_user:
            return None

        return {"id": current_user.id, "full_name": current_user.full_name, "email": current_user.email}

    @app.route("/")
    def index():
        return redirect(frontend_url)

    @app.route("/api/health")
    def api_health():
        return jsonify({"status": "ok", "service": "resource-management-api"})

    @app.route("/api/stats")
    def api_stats():
        current_user = get_current_user()
        if not current_user:
            return jsonify({"total": 0, "categories": [], "types": {"Free": 0, "Paid": 0}, "latest": None})

        resource_query = Resource.query.filter_by(user_id=current_user.id)
        resources = resource_query.all()
        categories = {}
        resource_types = {"Free": 0, "Paid": 0}

        for resource in resources:
            categories[resource.category] = categories.get(resource.category, 0) + 1
            normalized_type = resource.type if resource.type in resource_types else "Free"
            resource_types[normalized_type] += 1

        latest = resource_query.order_by(Resource.created_at.desc(), Resource.id.desc()).first()

        return jsonify(
            {
                "total": len(resources),
                "categories": [
                    {"name": name, "count": count}
                    for name, count in sorted(categories.items(), key=lambda item: item[0].lower())
                ],
                "types": resource_types,
                "latest": serialize_resource(latest) if latest else None,
            }
        )

    @app.route("/upload")
    def upload():
        return redirect(f"{frontend_url}/upload")

    @app.route("/resources-management")
    def resource_management():
        return redirect(f"{frontend_url}/manage")

    @app.route("/login", methods=["GET", "POST"])
    @app.route("/api/auth/login", methods=["POST"])
    def login():
        if request.method == "POST":
            payload = (request.get_json(silent=True) or {}) if request.is_json else request.form
            email = clean_text(payload.get("email"), "").lower()
            password = clean_text(payload.get("password"), "")

            user = db.session.query(User).filter_by(email=email).first()
            if not user or not user.check_password(password):
                error_message = "Invalid email or password."
                if wants_json():
                    return jsonify({"error": error_message}), 401
                flash(error_message, "error")
                return redirect(f"{frontend_url}/login")

            session["user_id"] = user.id
            session["user_name"] = user.full_name
            session["user_email"] = user.email

            success_message = f"Welcome back, {user.full_name}."
            if wants_json():
                return jsonify({"message": success_message, "user": {"id": user.id, "full_name": user.full_name, "email": user.email}})

            flash(success_message, "success")
            return redirect(frontend_url)

        return redirect(f"{frontend_url}/login")

    @app.route("/register", methods=["GET", "POST"])
    @app.route("/signup", methods=["GET", "POST"])
    @app.route("/api/auth/register", methods=["POST"])
    def register():
        if request.method == "POST":
            payload = (request.get_json(silent=True) or {}) if request.is_json else request.form
            full_name = clean_text(payload.get("full_name"), "")
            email = clean_text(payload.get("email"), "").lower()
            password = clean_text(payload.get("password"), "")
            confirm_password = clean_text(payload.get("confirm_password"), "")

            if not full_name or not email or not password:
                error_message = "All fields are required."
                if wants_json():
                    return jsonify({"error": error_message}), 400
                flash(error_message, "error")
                return redirect(f"{frontend_url}/register")

            if password != confirm_password:
                error_message = "Passwords do not match."
                if wants_json():
                    return jsonify({"error": error_message}), 400
                flash(error_message, "error")
                return redirect(f"{frontend_url}/register")

            existing_user = db.session.query(User).filter_by(email=email).first()
            if existing_user:
                error_message = "An account with that email already exists."
                if wants_json():
                    return jsonify({"error": error_message}), 409
                flash(error_message, "error")
                return redirect(f"{frontend_url}/register")

            user = User()
            user.full_name = full_name
            user.email = email
            user.set_password(password)
            db.session.add(user)
            db.session.commit()

            session["user_id"] = user.id
            session["user_name"] = user.full_name
            session["user_email"] = user.email

            success_message = "Account created successfully."
            if wants_json():
                return jsonify({"message": success_message, "user": {"id": user.id, "full_name": user.full_name, "email": user.email}}), 201

            flash(success_message, "success")
            return redirect(frontend_url)

        return redirect(f"{frontend_url}/register")

    @app.route("/logout", methods=["GET", "POST"])
    @app.route("/api/auth/logout", methods=["POST"])
    def logout():
        session.clear()
        if wants_json():
            return jsonify({"message": "Logged out successfully."})
        flash("You have been logged out.", "success")
        return redirect(frontend_url)

    @app.route("/api/auth/me")
    def auth_me():
        user = current_user_payload()
        return jsonify({"user": user})

    @app.route("/resources", methods=["GET", "POST"])
    @app.route("/resource", methods=["GET", "POST"])
    @app.route("/api/resources", methods=["GET", "POST"])
    def resources_collection():
        if request.method == "GET":
            resources = query_resources()
            payload = [serialize_resource(resource) for resource in resources]

            if request.path == "/resource":
                return jsonify(payload)

            return jsonify({"resources": payload, "count": len(payload)})

        try:
            resource = create_resource_from_request()
        except PermissionError as exc:
            return jsonify({"error": str(exc)}), 401
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

        return jsonify({"message": "Resource uploaded successfully.", "resource": serialize_resource(resource)}), 201

    @app.route("/resources/<int:resource_id>", methods=["GET", "DELETE"])
    @app.route("/resource/<int:resource_id>", methods=["GET", "DELETE"])
    @app.route("/api/resources/<int:resource_id>", methods=["GET", "DELETE"])
    def resource_detail(resource_id):
        current_user = get_current_user()
        resource = db.session.get(Resource, resource_id)
        if not resource or not current_user or resource.user_id != current_user.id:
            return jsonify({"error": "Resource not found"}), 404

        if request.method == "GET":
            return jsonify(serialize_resource(resource))

        remove_static_file(resource.image)
        remove_static_file(resource.attachment)
        db.session.delete(resource)
        db.session.commit()

        return jsonify({"message": "Resource deleted successfully.", "id": resource_id})

    @app.route("/search", methods=["GET"])
    @app.route("/api/resources/search", methods=["GET"])
    def resource_search():
        resources = query_resources()
        payload = [serialize_resource(resource) for resource in resources]
        return jsonify({"resources": payload, "count": len(payload)})

    @app.route("/3twehio48egh8ewe", methods=["POST"])
    def resource_upload():
        try:
            resource = create_resource_from_request()
        except PermissionError as exc:
            return jsonify({"error": str(exc)}), 401
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

        return jsonify({"message": "Resource uploaded successfully!", "resource": serialize_resource(resource)}), 200
