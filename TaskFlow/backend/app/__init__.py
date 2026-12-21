
import os
from flask_cors import CORS
from flask import Flask
from dotenv import load_dotenv
from sqlalchemy import text, URL
from flask_migrate import Migrate

from app.extensions import db


def create_app():
    load_dotenv()

    app = Flask(__name__)

    CORS(app, resources={r"/api/*": {"origins": ["http://localhost:3000"]}})

    # Database configuration
    db_host = os.getenv("DB_HOST")
    db_port = os.getenv("DB_PORT", "5432")
    db_user = os.getenv("DB_USER")
    db_password = os.getenv("DB_PASSWORD")
    db_name = os.getenv("DB_NAME", "taskflow_db")

    if all([db_host, db_user, db_password]):
        database_url = URL.create(
            drivername="postgresql+psycopg",
            username=db_user,
            password=db_password,
            host=db_host,
            port=int(db_port),
            database=db_name
        )
    else:
        # Local development fallback
        database_url = os.getenv("DATABASE_URL")

    if not database_url:
        raise RuntimeError("Database configuration is missing")

    app.config["SQLALCHEMY_DATABASE_URI"] = database_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # Initialize database extension
    db.init_app(app)
    migrate = Migrate(app, db)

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
        except Exception:
            app.logger.exception("Database connectivity check failed")
            return {"database": "connection failed"}, 500

    return app
