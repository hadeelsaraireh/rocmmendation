from flask import Blueprint, request, jsonify
from sqlalchemy import select, update
from datetime import datetime

from db import SessionLocal
from models import users, skills, user_skills

from utils.jwt_handler import (
    verify_token,
    get_token_from_header
)


users_bp = Blueprint(
    "users",
    __name__,
    url_prefix="/api/users"
)


# =====================================================
# AUTHENTICATION HELPER
# =====================================================

def get_current_user_id():

    auth_header = request.headers.get(
        "Authorization"
    )

    token = get_token_from_header(
        auth_header
    )

    payload = verify_token(token)

    if not payload:
        return None

    return payload.get("user_id")


# =====================================================
# GET CURRENT USER
# GET /api/users/me
# =====================================================

@users_bp.route(
    "/me",
    methods=["GET"]
)
def get_current_user():

    user_id = get_current_user_id()

    if not user_id:

        return jsonify({
            "message":
                "Authentication required."
        }), 401


    db = SessionLocal()

    try:

        user = db.execute(

            select(users).where(
                users.c.id == user_id,
                users.c.deleted_at.is_(None)
            )

        ).first()


        if not user:

            return jsonify({
                "message":
                    "User not found."
            }), 404


        user_data = user._mapping


        # =============================================
        # GET USER SKILLS
        # =============================================

        skill_rows = db.execute(

            select(
                skills.c.id,
                skills.c.name,
                skills.c.description,
                user_skills.c.proficiency_level
            )

            .join(
                user_skills,
                skills.c.id ==
                user_skills.c.skill_id
            )

            .where(
                user_skills.c.user_id ==
                user_id
            )

        ).all()


        user_skills_list = []


        for skill in skill_rows:

            skill_data = skill._mapping

            user_skills_list.append({

                "id":
                    skill_data["id"],

                "name":
                    skill_data["name"],

                "description":
                    skill_data["description"],

                "proficiency":
                    skill_data[
                        "proficiency_level"
                    ]

            })


        # =============================================
        # RETURN USER
        # =============================================

        return jsonify({

            "user": {

                "id":
                    user_data["id"],

                "username":
                    user_data["username"],

                "email":
                    user_data["email"],

                "phone":
                    user_data["phone"],

                "age":
                    user_data["age"],

                "major":
                    user_data["major"],

                "created_at":
                    user_data["created_at"],

                "updated_at":
                    user_data["updated_at"],

                "skills":
                    user_skills_list

            }

        }), 200


    except Exception as error:

        print(error)

        return jsonify({

            "message":
                "Unable to retrieve user profile."

        }), 500


    finally:

        db.close()


# =====================================================
# PUT CURRENT USER
# PUT /api/users/me
#
# PUT = replace/update complete editable profile
#
# EMAIL CANNOT BE CHANGED
# =====================================================

@users_bp.route(
    "/me",
    methods=["PUT"]
)
def update_user_put():

    user_id = get_current_user_id()

    if not user_id:

        return jsonify({
            "message":
                "Authentication required."
        }), 401


    data = request.get_json()

    if not data:

        return jsonify({
            "message":
                "Request body is required."
        }), 400


    # =============================================
    # EMAIL CANNOT BE CHANGED
    # =============================================

    if "email" in data:

        return jsonify({

            "message":
                "Email cannot be changed."

        }), 400


    # =============================================
    # REQUIRED EDITABLE FIELDS
    # =============================================

    required_fields = [
        "username",
        "phone",
        "age",
        "major"
    ]


    for field in required_fields:

        if field not in data:

            return jsonify({

                "message":
                    f"Missing field: {field}"

            }), 400


    db = SessionLocal()

    try:

        # =============================================
        # CHECK USER
        # =============================================

        existing_user = db.execute(

            select(users).where(

                users.c.id == user_id,

                users.c.deleted_at.is_(None)

            )

        ).first()


        if not existing_user:

            return jsonify({

                "message":
                    "User not found."

            }), 404


        # =============================================
        # CHECK USERNAME
        # =============================================

        username_exists = db.execute(

            select(users).where(

                users.c.username ==
                    data["username"],

                users.c.id != user_id,

                users.c.deleted_at.is_(None)

            )

        ).first()


        if username_exists:

            return jsonify({

                "message":
                    "Username already exists."

            }), 400


        # =============================================
        # UPDATE PROFILE
        #
        # EMAIL IS NOT INCLUDED
        # =============================================

        db.execute(

            update(users)

            .where(
                users.c.id == user_id
            )

            .values(

                username=data["username"],

                phone=data["phone"],

                age=data["age"],

                major=data["major"],

                updated_at=datetime.utcnow()

            )

        )


        db.commit()


        return jsonify({

            "message":
                "Profile updated successfully."

        }), 200


    except Exception as error:

        db.rollback()

        print(error)


        return jsonify({

            "message":
                "Unable to update profile."

        }), 500


    finally:

        db.close()


# =====================================================
# PATCH CURRENT USER
# PATCH /api/users/me
#
# PATCH = update only provided fields
#
# EMAIL CANNOT BE CHANGED
# =====================================================

@users_bp.route(
    "/me",
    methods=["PATCH"]
)
def update_user_patch():

    user_id = get_current_user_id()

    if not user_id:

        return jsonify({

            "message":
                "Authentication required."

        }), 401


    data = request.get_json()

    if not data:

        return jsonify({

            "message":
                "Request body is required."

        }), 400


    # =============================================
    # EMAIL CANNOT BE CHANGED
    # =============================================

    if "email" in data:

        return jsonify({

            "message":
                "Email cannot be changed."

        }), 400


    # =============================================
    # ALLOWED EDITABLE FIELDS
    # =============================================

    allowed_fields = [
        "username",
        "phone",
        "age",
        "major"
    ]


    update_data = {}


    for field in allowed_fields:

        if field in data:

            update_data[field] = data[field]


    if not update_data:

        return jsonify({

            "message":
                "No valid fields to update."

        }), 400


    db = SessionLocal()

    try:

        # =============================================
        # CHECK USER
        # =============================================

        existing_user = db.execute(

            select(users).where(

                users.c.id == user_id,

                users.c.deleted_at.is_(None)

            )

        ).first()


        if not existing_user:

            return jsonify({

                "message":
                    "User not found."

            }), 404


        # =============================================
        # CHECK USERNAME
        # =============================================

        if "username" in update_data:

            username_exists = db.execute(

                select(users).where(

                    users.c.username ==
                        update_data["username"],

                    users.c.id != user_id,

                    users.c.deleted_at.is_(None)

                )

            ).first()


            if username_exists:

                return jsonify({

                    "message":
                        "Username already exists."

                }), 400


        # =============================================
        # UPDATE
        # =============================================

        update_data["updated_at"] = (
            datetime.utcnow()
        )


        db.execute(

            update(users)

            .where(
                users.c.id == user_id
            )

            .values(
                **update_data
            )

        )


        db.commit()


        return jsonify({

            "message":
                "Profile updated successfully."

        }), 200


    except Exception as error:

        db.rollback()

        print(error)


        return jsonify({

            "message":
                "Unable to update profile."

        }), 500


    finally:

        db.close()


# =====================================================
# SOFT DELETE CURRENT USER
# DELETE /api/users/me
# =====================================================

@users_bp.route(
    "/me",
    methods=["DELETE"]
)
def delete_current_user():

    user_id = get_current_user_id()

    if not user_id:

        return jsonify({

            "message":
                "Authentication required."

        }), 401


    db = SessionLocal()

    try:

        existing_user = db.execute(

            select(users).where(

                users.c.id == user_id,

                users.c.deleted_at.is_(None)

            )

        ).first()


        if not existing_user:

            return jsonify({

                "message":
                    "User not found."

            }), 404


        # =============================================
        # SOFT DELETE
        # =============================================

        db.execute(

            update(users)

            .where(
                users.c.id == user_id
            )

            .values(

                deleted_at=datetime.utcnow(),

                updated_at=datetime.utcnow()

            )

        )


        db.commit()


        return jsonify({

            "message":
                "Account deleted successfully."

        }), 200


    except Exception as error:

        db.rollback()

        print(error)


        return jsonify({

            "message":
                "Unable to delete account."

        }), 500


    finally:

        db.close()