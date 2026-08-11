from flask import jsonify


def register_error_handlers(app):

    @app.errorhandler(400)
    def bad_request(error):

        return jsonify({
            "message": "Bad request."
        }), 400


    @app.errorhandler(401)
    def unauthorized(error):

        return jsonify({
            "message": "Authentication required."
        }), 401


    @app.errorhandler(403)
    def forbidden(error):

        return jsonify({
            "message": "Access forbidden."
        }), 403


    @app.errorhandler(404)
    def not_found(error):

        return jsonify({
            "message": "Resource not found."
        }), 404


    @app.errorhandler(405)
    def method_not_allowed(error):

        return jsonify({
            "message": "Method not allowed."
        }), 405


    @app.errorhandler(500)
    def internal_server_error(error):

        return jsonify({
            "message": "Internal server error."
        }), 500