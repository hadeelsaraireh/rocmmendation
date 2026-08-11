from flask import Flask

from routes.auth import auth_bp
from routes.pages import pages_bp
from routes.users import users_bp
from routes.courses import courses_bp
from routes.recommendations import recommendations_bp
from routes.enrollments import enrollments_bp


from utils.error_handlers import register_error_handlers


app = Flask(
    __name__,
    static_folder="static",
    static_url_path="/static"
)

# Register routes

app.register_blueprint(auth_bp)
app.register_blueprint(pages_bp)
app.register_blueprint(users_bp)
app.register_blueprint(courses_bp)
app.register_blueprint(recommendations_bp)
app.register_blueprint(enrollments_bp)

# Register error handlers

register_error_handlers(app)


# Run application

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )