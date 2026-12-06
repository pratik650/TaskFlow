
from flask import Blueprint, jsonify, request
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models import Project, Task


task_bp = Blueprint(
    "tasks",
    __name__,
    url_prefix="/api/tasks"
)


# Convert a Task object into JSON-compatible data
def serialize_task(task):
    return {
        "id": task.id,
        "title": task.title,
        "project_id": task.project_id,
        "project_name": task.project.name,
        "priority": task.priority,
        "done": task.done
    }


# Validate task input
def validate_task_data(data, partial=False):
    if not isinstance(data, dict):
        return "Request body must be valid JSON"

    if not partial or "title" in data:
        title = data.get("title")

        if not isinstance(title, str) or not title.strip():
            return "Task title is required"

    if not partial or "project_id" in data:
        project_id = data.get("project_id")

        if isinstance(project_id, bool) or not isinstance(project_id, int):
            return "A valid project_id is required"

        if db.session.get(Project, project_id) is None:
            return "Project does not exist"

    if "priority" in data:
        if data["priority"] not in ["High", "Medium", "Low"]:
            return "Priority must be High, Medium or Low"

    if "done" in data:
        if not isinstance(data["done"], bool):
            return "Done must be true or false"

    return None


# GET all tasks
@task_bp.route("/", methods=["GET"])
def get_tasks():
    tasks = Task.query.order_by(Task.id.desc()).all()

    return jsonify({
        "message": "Tasks fetched successfully",
        "data": [serialize_task(task) for task in tasks]
    }), 200


# GET a single task
@task_bp.route("/<int:task_id>", methods=["GET"])
def get_task(task_id):
    task = db.session.get(Task, task_id)

    if task is None:
        return jsonify({"error": "Task not found"}), 404

    return jsonify({
        "data": serialize_task(task)
    }), 200


# CREATE a task
@task_bp.route("/", methods=["POST"])
def create_task():
    data = request.get_json(silent=True)

    error = validate_task_data(data)

    if error:
        return jsonify({"error": error}), 400

    try:
        task = Task(
            title=data["title"].strip(),
            project_id=data["project_id"],
            priority=data.get("priority", "Medium"),
            done=data.get("done", False)
        )

        db.session.add(task)
        db.session.commit()

        return jsonify({
            "message": "Task created successfully",
            "data": serialize_task(task)
        }), 201

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


# UPDATE a task
@task_bp.route("/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    task = db.session.get(Task, task_id)

    if task is None:
        return jsonify({"error": "Task not found"}), 404

    data = request.get_json(silent=True)

    error = validate_task_data(data, partial=True)

    if error:
        return jsonify({"error": error}), 400

    try:
        if "title" in data:
            task.title = data["title"].strip()

        if "project_id" in data:
            task.project_id = data["project_id"]

        if "priority" in data:
            task.priority = data["priority"]

        if "done" in data:
            task.done = data["done"]

        db.session.commit()

        return jsonify({
            "message": "Task updated successfully",
            "data": serialize_task(task)
        }), 200

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


# DELETE a task
@task_bp.route("/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    task = db.session.get(Task, task_id)

    if task is None:
        return jsonify({"error": "Task not found"}), 404

    try:
        db.session.delete(task)
        db.session.commit()

        return jsonify({
            "message": "Task deleted successfully"
        }), 200

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500
