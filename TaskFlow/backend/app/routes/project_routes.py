
from datetime import date

from flask import Blueprint, jsonify, request
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models import Project


project_bp = Blueprint(
    "projects",
    __name__,
    url_prefix="/api/projects"
)


# Convert a Project object into JSON-compatible data
def serialize_project(project):
    return {
        "id": project.id,
        "name": project.name,
        "category": project.category,
        "description": project.description,
        "progress": project.progress,
        "color": project.color,
        "deadline": (
            project.deadline.isoformat()
            if project.deadline
            else None
        )
    }


# GET all projects
@project_bp.route("/", methods=["GET"])
def get_projects():
    projects = Project.query.order_by(Project.id.desc()).all()

    return jsonify({
        "message": "Projects fetched successfully",
        "data": [serialize_project(project) for project in projects]
    }), 200


# GET a single project
@project_bp.route("/<int:project_id>", methods=["GET"])
def get_project(project_id):
    project = db.session.get(Project, project_id)

    if project is None:
        return jsonify({"error": "Project not found"}), 404

    return jsonify({
        "data": serialize_project(project)
    }), 200


# CREATE a project
@project_bp.route("/", methods=["POST"])
def create_project():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be valid JSON"}), 400

    name = data.get("name")
    category = data.get("category")

    if not isinstance(name, str) or not name.strip():
        return jsonify({"error": "Project name is required"}), 400

    if not isinstance(category, str) or not category.strip():
        return jsonify({"error": "Project category is required"}), 400

    try:
        progress = data.get("progress", 0)

        if isinstance(progress, bool) or not isinstance(progress, int):
            return jsonify({"error": "Progress must be an integer"}), 400

        if not 0 <= progress <= 100:
            return jsonify({"error": "Progress must be between 0 and 100"}), 400

        deadline_value = data.get("deadline")
        deadline = (
            date.fromisoformat(deadline_value)
            if deadline_value
            else None
        )

        project = Project(
            name=name.strip(),
            category=category.strip(),
            description=data.get("description"),
            progress=progress,
            color=data.get("color"),
            deadline=deadline
        )

        db.session.add(project)
        db.session.commit()

        return jsonify({
            "message": "Project created successfully",
            "data": serialize_project(project)
        }), 201

    except ValueError:
        db.session.rollback()
        return jsonify({
            "error": "Invalid deadline. Use YYYY-MM-DD format."
        }), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


# UPDATE a project
@project_bp.route("/<int:project_id>", methods=["PUT"])
def update_project(project_id):
    project = db.session.get(Project, project_id)

    if project is None:
        return jsonify({"error": "Project not found"}), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be valid JSON"}), 400

    try:
        if "name" in data:
            if not isinstance(data["name"], str) or not data["name"].strip():
                return jsonify({"error": "Project name cannot be empty"}), 400
            project.name = data["name"].strip()

        if "category" in data:
            if not isinstance(data["category"], str) or not data["category"].strip():
                return jsonify({"error": "Project category cannot be empty"}), 400
            project.category = data["category"].strip()

        if "description" in data:
            project.description = data["description"]

        if "progress" in data:
            progress = data["progress"]

            if isinstance(progress, bool) or not isinstance(progress, int):
                return jsonify({"error": "Progress must be an integer"}), 400

            if not 0 <= progress <= 100:
                return jsonify({"error": "Progress must be between 0 and 100"}), 400

            project.progress = progress

        if "color" in data:
            project.color = data["color"]

        if "deadline" in data:
            deadline_value = data["deadline"]
            project.deadline = (
                date.fromisoformat(deadline_value)
                if deadline_value
                else None
            )

        db.session.commit()

        return jsonify({
            "message": "Project updated successfully",
            "data": serialize_project(project)
        }), 200

    except ValueError:
        db.session.rollback()
        return jsonify({
            "error": "Invalid deadline. Use YYYY-MM-DD format."
        }), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


# DELETE a project
@project_bp.route("/<int:project_id>", methods=["DELETE"])
def delete_project(project_id):
    project = db.session.get(Project, project_id)

    if project is None:
        return jsonify({"error": "Project not found"}), 404

    try:
        db.session.delete(project)
        db.session.commit()

        return jsonify({
            "message": "Project deleted successfully"
        }), 200

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500
