from app_ import db

class Resource(db.Model):
    __tablename__ = "resources"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    link = db.Column(db.String(255), nullable=False)
    type = db.Column(db.String(50), nullable=False) 
    category = db.Column(db.String(50), nullable=False)
    image = db.Column(db.String(255), nullable=False)

    def __repr__(self):
        return f"<Resource {self.title}>"