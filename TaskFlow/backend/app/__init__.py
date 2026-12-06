import os
from flask_cors import CORS
from flask import Flask
from dotenv import load_dotenv
from sqlalchemy import text

from app.extensions import db


def create_app():
    load_dotenv()

    app = Flask(__name__)

    CORS(app, resources={r"/api/*": {"origins": ["http://localhost:3000"]}})

    # Database configuration
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # Initialize database extension
    db.init_app(app)
    from app.models import Project, Task

    # Register API blueprints
    from app.routes.project_routes import project_bp
    from app.routes.task_routes import task_bp

    app.register_blueprint(project_bp)
    app.register_blueprint(task_bp)

    # Health check
    @app.route("/api/health", methods=["GET"])
    def health_check():
        return {"status": "healthy", "service": "TaskFlow Backend"}, 200

    # Database connection check
    @app.route("/api/db-check", methods=["GET"])
    def database_check():
        try:
            db.session.execute(text("SELECT 1"))

            return {"database": "connected"}, 200

        except Exception as error:
            return {"database": "connection failed", "error": str(error)}, 500

    return app
