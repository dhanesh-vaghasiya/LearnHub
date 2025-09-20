import json
import os
from flask import flash, redirect, render_template, request, url_for, jsonify, current_app
from werkzeug.utils import secure_filename
from model import Resource  

def route(app, db):
    
    app.secret_key = "your_secret_key"
    
    @app.route("/")
    def index():
        return render_template("index.html", title_name="Home")

    @app.route("/login", endpoint='login_page')
    def login():
        return render_template("login.html", title_name="Login")

    @app.route("/register", endpoint='register')
    def register():
        return render_template("sign-up.html", title_name="Register")
    
        
    
    @app.route("/resource", methods=["GET", 'POST', 'DELETE'])
    @app.route("/resource/<int:resource_id>", methods=["GET", 'DELETE'])
    def send_resource(resource_id=None):
        if request.method == "GET":
            if resource_id:
                resource = Resource.query.get(resource_id)
                if not resource:
                    return jsonify({"error": "Resource not found"}), 404
                data = {
                    "id": resource.id,
                    "title": resource.title,
                    "description": resource.description,
                    "link": resource.link,
                    "type": resource.type,
                    "category": resource.category,
                    "image": resource.image
                }
                return jsonify(data)
            else:
                resources = Resource.query.all()
                data = [
                    {
                        "id": r.id,
                        "title": r.title,
                        "description": r.description,
                        "link": r.link,
                        "type": r.type,
                        "category": r.category,
                        "image": r.image
                    }
                    for r in resources
                ]
                return jsonify(data)
        
        elif request.method == "DELETE":
            if not resource_id:
                return jsonify({"error": "Resource ID is required"}), 400
            resource = Resource.query.get(resource_id)
            if not resource:
                return jsonify({"error": "Resource not found"}), 404
            db.session.delete(resource)
            db.session.commit()
            return jsonify({"message": "Resource deleted successfully"})
        

    @app.route("/resources-management")
    def resource():
        return render_template("resource_management.html", submitted='false')

    @app.route("/upload", endpoint='upload_page')
    def upload():
        return render_template("upload.html", title_name="Upload Resource")

    # @app.route("/delete-resource", methods=["POST"])
    # def delete_resource():
    #     resource_id = request.json.get("id")
    #     if not resource_id:
    #         return jsonify({"error": "Resource ID is required"}), 400

    #     resource = Resource.query.get(resource_id)
    #     if not resource:
    #         return jsonify({"error": "Resource not found"}), 404

    #     db.session.delete(resource)
    #     db.session.commit()

    #     return jsonify({"message": "Resource deleted successfully"})

    @app.route("/3twehio48egh8ewe", methods=["POST"])
    def resource_upload():
        if "image" not in request.files:
            return jsonify({"error": "No file part"}), 400

        image = request.files["image"]
        if image.filename == "":
            return jsonify({"error": "No selected file"}), 400

        filename = secure_filename(image.filename)
        img_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        image.save(img_path)

        image_url = url_for("static", filename=f'uploads/{filename}')  
        new_data = {
            "title": request.values["title"],
            "description": request.values["description"],
            "link": request.values["link"],
            "type": request.values["type"],
            "category": request.values["category"],
            "image": image_url
        }

        # Save to database
        resource = Resource(
            title=new_data["title"],
            description=new_data["description"],
            link=new_data["link"],
            type=new_data["type"],
            category=new_data["category"],
            image=image_url
        )
        db.session.add(resource)
        db.session.commit()
        return jsonify({'message': 'Resource uploaded successfully!'}), 200