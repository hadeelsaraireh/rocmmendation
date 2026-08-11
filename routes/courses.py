from flask import Blueprint, request, jsonify
from sqlalchemy import select, or_

from db import SessionLocal
from models import courses


courses_bp = Blueprint(
    "courses",
    __name__,
    url_prefix="/api/courses"
)


# =====================================================
# GET ALL COURSES
# =====================================================

@courses_bp.route("", methods=["GET"])
def get_courses():

    db = SessionLocal()

    try:

        # Search parameters

        query_text = request.args.get(
            "q",
            ""
        ).strip()

        skill = request.args.get(
            "skill",
            ""
        ).strip()

        instructor = request.args.get(
            "instructor",
            ""
        ).strip()

        sort = request.args.get(
            "sort",
            "title"
        )

        page = request.args.get(
            "page",
            1,
            type=int
        )

        limit = request.args.get(
            "limit",
            10,
            type=int
        )


        # Prevent invalid values

        if page < 1:
            page = 1

        if limit < 1:
            limit = 10

        if limit > 100:
            limit = 100


        # =============================================
        # Build query
        # =============================================

        query = select(courses)


        # Search title and description

        if query_text:

            query = query.where(

                or_(

                    courses.c.title.ilike(
                        f"%{query_text}%"
                    ),

                    courses.c.description.ilike(
                        f"%{query_text}%"
                    )

                )

            )


        # Filter by skill

        if skill:

            query = query.where(

                courses.c.skill_requirements.ilike(
                    f"%{skill}%"
                )

            )


        # Filter by instructor

        if instructor:

            query = query.where(

                courses.c.instructor.ilike(
                    f"%{instructor}%"
                )

            )


        # =============================================
        # Sorting
        # =============================================

        if sort == "title":

            query = query.order_by(
                courses.c.title
            )

        elif sort == "newest":

            query = query.order_by(
                courses.c.created_at.desc()
            )

        else:

            query = query.order_by(
                courses.c.title
            )


        # =============================================
        # Pagination
        # =============================================

        offset = (page - 1) * limit

        query = query.offset(
            offset
        ).limit(
            limit
        )


        result = db.execute(query).all()


        course_list = []


        for row in result:

            course = row._mapping

            course_list.append({

                "id":
                    course["id"],

                "title":
                    course["title"],

                "description":
                    course["description"],

                "instructor":
                    course["instructor"],

                "skill_requirements":
                    course["skill_requirements"],

                "created_at":
                    course["created_at"],

                "updated_at":
                    course["updated_at"]

            })


        return jsonify({

            "courses":
                course_list,

            "page":
                page,

            "limit":
                limit,

            "count":
                len(course_list)

        }), 200


    except Exception as error:

        print(error)

        return jsonify({

            "message":
                "Unable to retrieve courses."

        }), 500


    finally:

        db.close()

        # =====================================================
# GET SINGLE COURSE
# =====================================================

@courses_bp.route("/<int:course_id>", methods=["GET"])
def get_course(course_id):

    db = SessionLocal()

    try:

        query = select(courses).where(
            courses.c.id == course_id
        )

        result = db.execute(
            query
        ).first()


        if not result:

            return jsonify({

                "message":
                    "Course not found."

            }), 404


        course = result._mapping


        return jsonify({

            "course": {

                "id":
                    course["id"],

                "title":
                    course["title"],

                "description":
                    course["description"],

                "instructor":
                    course["instructor"],

                "skill_requirements":
                    course["skill_requirements"],

                "created_at":
                    course["created_at"],

                "updated_at":
                    course["updated_at"]

            }

        }), 200


    except Exception as error:

        print(error)

        return jsonify({

            "message":
                "Unable to retrieve course."

        }), 500


    finally:

        db.close()