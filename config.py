import os


class Config:

    SECRET_KEY = os.getenv(
        "SECRET_KEY",
        "course_recommendation_secret_key"
    )

    DATABASE_URL = os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg2://postgres:hadeel@localhost/course_recommendation_db"
    )