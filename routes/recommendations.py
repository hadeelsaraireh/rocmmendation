from flask import Blueprint, request, jsonify
from sqlalchemy import select

from db import SessionLocal

from models import (
    users,
    skills,
    user_skills,
    courses
)

from utils.jwt_handler import (
    verify_token,
    get_token_from_header
)


recommendations_bp = Blueprint(
    "recommendations",
    __name__,
    url_prefix="/api"
)


# =====================================================
# GET CURRENT USER ID FROM JWT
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
# POST /api/recommend
# =====================================================

@recommendations_bp.route(
    "/recommend",
    methods=["POST"]
)
def recommend_courses():

    # =================================================
    # Authentication
    # =================================================

    user_id = get_current_user_id()

    if not user_id:

        return jsonify({
            "message": "Authentication required."
        }), 401


    db = SessionLocal()

    try:

        # =============================================
        # Check user
        # =============================================

        current_user = db.execute(

            select(users).where(
                users.c.id == user_id,
                users.c.deleted_at.is_(None)
            )

        ).first()


        if not current_user:

            return jsonify({
                "message": "User not found."
            }), 404


        # =============================================
        # Get user's skills
        # =============================================

        user_skill_rows = db.execute(

            select(
                skills.c.id,
                skills.c.name,
                user_skills.c.proficiency_level
            )

            .join(
                user_skills,
                skills.c.id == user_skills.c.skill_id
            )

            .where(
                user_skills.c.user_id == user_id
            )

        ).all()


        user_skills_list = []


        for row in user_skill_rows:

            row_data = row._mapping

            user_skills_list.append({

                "id": row_data["id"],

                "name": row_data["name"],

                "proficiency":
                    row_data["proficiency_level"]

            })


        # =============================================
        # No skills
        # =============================================

        if not user_skills_list:

            return jsonify({

                "message":
                    "Add skills to your profile to get personalized recommendations.",

                "recommendations": []

            }), 200


        # =============================================
        # Get courses
        # =============================================

        course_rows = db.execute(
            select(courses)
        ).all()


        recommendations = []


        # =============================================
        # User skill names
        # =============================================

        user_skill_names = [

            skill["name"]
            .strip()
            .lower()

            for skill in user_skills_list

        ]


        # =============================================
        # Calculate recommendations
        # =============================================

        for course_row in course_rows:

            course = course_row._mapping


            requirements = str(
                course["skill_requirements"] or ""
            )


            course_skills = [

                skill.strip().lower()

                for skill in requirements.split(",")

                if skill.strip()

            ]


            if not course_skills:

                continue


            # =========================================
            # Matching skills
            # =========================================

            matched_skills = [

                skill

                for skill in course_skills

                if skill in user_skill_names

            ]


            if not matched_skills:

                continue


            # =========================================
            # Match score
            # =========================================

            match_score = round(

                (
                    len(matched_skills)
                    /
                    len(course_skills)
                ) * 100

            )


            # =========================================
            # Explanation
            # =========================================

            explanation = (
                "Matches your "
                +
                ", ".join(matched_skills)
                +
                " skill"
                +
                (
                    "s"
                    if len(matched_skills) > 1
                    else ""
                )
            )


            recommendations.append({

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

                "match_score":
                    match_score,

                "matched_skills":
                    matched_skills,

                "explanation":
                    explanation

            })


        # =============================================
        # Sort by match score
        # =============================================

        recommendations.sort(
            key=lambda course:
                course["match_score"],
            reverse=True
        )


        # =============================================
        # Get limit
        # =============================================

        data = request.get_json(
            silent=True
        ) or {}


        limit = data.get(
            "limit",
            10
        )


        try:

            limit = int(limit)

        except (TypeError, ValueError):

            limit = 10


        if limit < 1:

            limit = 10


        recommendations = (
            recommendations[:limit]
        )


        # =============================================
        # Response
        # =============================================

        return jsonify({

            "count":
                len(recommendations),

            "recommendations":
                recommendations

        }), 200


    except Exception as error:

        print(
            "Recommendation Error:",
            error
        )


        return jsonify({

            "message":
                "Unable to generate recommendations."

        }), 500


    finally:

        db.close()