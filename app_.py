from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
import os

db = SQLAlchemy()
migrate = Migrate()

def createApp():
    app = Flask(__name__, template_folder="templates", static_folder='static', static_url_path='/')

    app.config["SQLALCHEMY_DATABASE_URI"] = 'mysql+pymysql://root:123456789@localhost/res_db'
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    db.init_app(app)
    migrate.init_app(app, db)

    UPLOAD_FOLDER = "static/uploads"
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

    from model import Resource  
    from route import route
    route(app, db)

    with app.app_context():
        db.create_all()

    return app
