from flask import Blueprint, request, jsonify
from sqlalchemy import select

from db import SessionLocal
from models import enrollments, courses

from utils.jwt_handler import (
    verify_token,
    get_token_from_header
)


enrollments_bp = Blueprint(
    "enrollments",
    __name__,
    url_prefix="/api"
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
# POST /api/courses/<course_id>/enroll
# =====================================================

@enrollments_bp.route(
    "/courses/<int:course_id>/enroll",
    methods=["POST"]
)
def enroll_in_course(course_id):

    user_id = get_current_user_id()

    if not user_id:

        return jsonify({
            "message":
                "Authentication required."
        }), 401


    db = SessionLocal()

    try:

        # =============================================
        # Check course
        # =============================================

        course = db.execute(

            select(courses).where(
                courses.c.id == course_id
            )

        ).first()


        if not course:

            return jsonify({
                "message":
                    "Course not found."
            }), 404


        # =============================================
        # Check if already enrolled
        # =============================================

        existing_enrollment = db.execute(

            select(enrollments).where(

                enrollments.c.user_id == user_id,

                enrollments.c.course_id == course_id

            )

        ).first()


        if existing_enrollment:

            return jsonify({
                "message":
                    "You are already enrolled in this course."
            }), 400


        # =============================================
        # Create enrollment
        # =============================================

        result = db.execute(

            enrollments.insert().values(

                user_id=user_id,

                course_id=course_id

            )

        )


        enrollment_id = (
            result.inserted_primary_key[0]
        )


        db.commit()


        return jsonify({

            "message":
                "Successfully enrolled in the course.",

            "enrollment": {

                "id":
                    enrollment_id,

                "user_id":
                    user_id,

                "course_id":
                    course_id

            }

        }), 201


    except Exception as error:

        db.rollback()

        print(error)


        return jsonify({

            "message":
                "Unable to enroll in course."

        }), 500


    finally:

        db.close()
        # =====================================================
# GET USER ENROLLMENTS
# =====================================================

@enrollments_bp.route(
    "/users/me/enrollments",
    methods=["GET"]
)
def get_my_enrollments():

    user_id = get_current_user_id()

    if not user_id:

        return jsonify({
            "message":
                "Authentication required."
        }), 401


    db = SessionLocal()

    try:

        result = db.execute(

            select(
                enrollments.c.id,
                enrollments.c.course_id,
                enrollments.c.enrolled_at,
                courses.c.title,
                courses.c.description,
                courses.c.instructor,
                courses.c.skill_requirements
            )
            .join(
                courses,
                courses.c.id ==
                enrollments.c.course_id
            )
            .where(
                enrollments.c.user_id ==
                user_id
            )
            .order_by(
                enrollments.c.enrolled_at.desc()
            )

        ).all()


        enrolled_courses = []


        for row in result:

            course = row._mapping

            enrolled_courses.append({

                "enrollment_id":
                    course["id"],

                "course_id":
                    course["course_id"],

                "title":
                    course["title"],

                "description":
                    course["description"],

                "instructor":
                    course["instructor"],

                "skill_requirements":
                    course["skill_requirements"],

                "enrolled_at":
                    course["enrolled_at"]

            })


        return jsonify({

            "count":
                len(enrolled_courses),

            "courses":
                enrolled_courses

        }), 200


    except Exception as error:

        print(error)

        return jsonify({

            "message":
                "Unable to retrieve enrollments."

        }), 500


    finally:

        db.close()
        # =====================================================
# DELETE MY ENROLLMENT
# =====================================================

@enrollments_bp.route(
    "/courses/<int:course_id>/enroll",
    methods=["DELETE"]
)
def delete_enrollment(course_id):

    user_id = get_current_user_id()

    if not user_id:

        return jsonify({
            "message":
                "Authentication required."
        }), 401


    db = SessionLocal()

    try:

        # =============================================
        # Find enrollment
        # =============================================

        enrollment = db.execute(

            select(enrollments).where(

                enrollments.c.user_id == user_id,

                enrollments.c.course_id == course_id

            )

        ).first()


        if not enrollment:

            return jsonify({

                "message":
                    "You are not enrolled in this course."

            }), 404


        # =============================================
        # Delete enrollment
        # =============================================

        db.execute(

            enrollments.delete().where(

                enrollments.c.user_id == user_id,

                enrollments.c.course_id == course_id

            )

        )


        db.commit()


        return jsonify({

            "message":
                "Enrollment cancelled successfully."

        }), 200


    except Exception as error:

        db.rollback()

        print(error)


        return jsonify({

            "message":
                "Unable to cancel enrollment."

        }), 500


    finally:

        db.close()