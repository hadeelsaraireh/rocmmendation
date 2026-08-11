from flask import Blueprint, request, jsonify
from sqlalchemy import select
import re

from db import SessionLocal
from models import users, skills, user_skills

from utils.password import hash_password, verify_password
from utils.jwt_handler import generate_token


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/auth"
)


@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json()

    if not data:
        return jsonify({
            "message": "Request body is required."
        }), 400

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    phone = data.get("phone")
    age = data.get("age")
    major = data.get("major")

    selected_skills = data.get("skills", [])

    if not username or not email or not password:
        return jsonify({
            "message": "Username, email and password are required."
        }), 400

    email_pattern = r"^[^\s@]+@[^\s@]+\.[^\s@]+$"

    if not re.match(email_pattern, email):
        return jsonify({
            "message": "Please enter a valid email address."
        }), 400

    if len(password) < 8:
        return jsonify({
            "message": "Password must be at least 8 characters."
        }), 400

    if phone and not re.fullmatch(r"\d{10}", str(phone)):
        return jsonify({
            "message": "Phone number must contain exactly 10 digits."
        }), 400

    allowed_majors = [
        "Computer Science",
        "Information Technology",
        "Software Engineering",
        "Cyber Security",
        "Artificial Intelligence",
        "Data Science",
        "Computer Engineering",
        "Other"
    ]

    if major and major not in allowed_majors:
        return jsonify({
            "message": "Please select a valid major."
        }), 400

    db = SessionLocal()

    try:

        existing_username = db.execute(
            select(users).where(
                users.c.username == username
            )
        ).first()

        if existing_username:
            return jsonify({
                "message": "Username already exists."
            }), 400

        existing_email = db.execute(
            select(users).where(
                users.c.email == email
            )
        ).first()

        if existing_email:
            return jsonify({
                "message": "Email already exists."
            }), 400

        password_hash = hash_password(password)

        result = db.execute(
            users.insert().values(
                username=username,
                email=email,
                password=password_hash,
                phone=phone,
                age=age,
                major=major
            )
        )

        user_id = result.inserted_primary_key[0]

        allowed_proficiency = [
            "beginner",
            "intermediate",
            "advanced"
        ]

        for skill_data in selected_skills:

            if not isinstance(skill_data, dict):
                continue

            skill_name = skill_data.get("name")

            proficiency = skill_data.get(
                "proficiency",
                "beginner"
            )

            if not skill_name:
                continue

            if proficiency not in allowed_proficiency:
                proficiency = "beginner"

            skill = db.execute(
                select(skills).where(
                    skills.c.name == skill_name
                )
            ).first()

            if not skill:

                skill_result = db.execute(
                    skills.insert().values(
                        name=skill_name,
                        description=None
                    )
                )

                skill_id = (
                    skill_result
                    .inserted_primary_key[0]
                )

            else:

                skill_id = skill._mapping["id"]

            db.execute(
                user_skills.insert().values(
                    user_id=user_id,
                    skill_id=skill_id,
                    proficiency_level=proficiency
                )
            )

        db.commit()

        token = generate_token(user_id)

        return jsonify({
            "user": {
                "id": user_id,
                "username": username,
                "email": email
            },
            "token": token
        }), 201

    except Exception as error:

        db.rollback()

        print(error)

        return jsonify({
            "message":
                "An error occurred while creating the account."
        }), 500

    finally:

        db.close()


@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    if not data:
        return jsonify({
            "message": "Request body is required."
        }), 400

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required."
        }), 400

    db = SessionLocal()

    try:

        user = db.execute(
            select(users).where(
                users.c.email == email,
                users.c.deleted_at.is_(None)
            )
        ).first()

        if not user:
            return jsonify({
                "message": "Invalid email or password."
            }), 401

        user_data = user._mapping

        if not verify_password(
            password,
            user_data["password"]
        ):
            return jsonify({
                "message": "Invalid email or password."
            }), 401

        token = generate_token(
            user_data["id"]
        )

        return jsonify({
            "user": {
                "id": user_data["id"],
                "username": user_data["username"],
                "email": user_data["email"]
            },
            "token": token
        }), 200

    except Exception as error:

        print(error)

        return jsonify({
            "message":
                "An error occurred during login."
        }), 500

    finally:

        db.close()