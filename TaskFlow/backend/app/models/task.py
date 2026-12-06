from app.extensions import db


class Task(db.Model):
    __tablename__ = "tasks"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    project_id = db.Column(
        db.Integer,
        db.ForeignKey("projects.id"),
        nullable=False
    )
    priority = db.Column(db.String(20), default="Medium", nullable=False)
    done = db.Column(db.Boolean, default=False, nullable=False)

    # Each task belongs to one project
    project = db.relationship(
        "Project",
        back_populates="tasks"
    )

    def __repr__(self):
        return f"<Task {self.title}>"