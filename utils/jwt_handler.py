import jwt

from datetime import datetime, timedelta

from config import Config


def generate_token(user_id):

    payload = {

        "user_id": user_id,

        "exp":
            datetime.utcnow()
            + timedelta(hours=24)

    }

    token = jwt.encode(

        payload,

        Config.SECRET_KEY,

        algorithm="HS256"

    )

    return token


def verify_token(token):

    if not token:

        return None

    try:

        payload = jwt.decode(

            token,

            Config.SECRET_KEY,

            algorithms=["HS256"]

        )

        return payload

    except jwt.ExpiredSignatureError:

        return None

    except jwt.InvalidTokenError:

        return None


def get_token_from_header(auth_header):

    if not auth_header:

        return None

    if not auth_header.startswith("Bearer "):

        return None

    return auth_header.split(
        " ",
        1
    )[1]