from flask import Blueprint, render_template


pages_bp = Blueprint(
    "pages",
    __name__
)


@pages_bp.route("/")
def home():

    return render_template("login.html")


@pages_bp.route("/login-page")
def login_page():

    return render_template("login.html")


@pages_bp.route("/register-page")
def register_page():

    return render_template("register.html")


@pages_bp.route("/courses-page")
def courses_page():

    return render_template("courses.html")


@pages_bp.route("/course-details-page")
def course_details_page():

    return render_template("course-details.html")


@pages_bp.route("/recommendations-page")
def recommendations_page():

    return render_template("recommendations.html")


@pages_bp.route("/profile-page")
def profile_page():

    return render_template("profile.html")