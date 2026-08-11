from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Table,
    Text
)

from sqlalchemy.orm import declarative_base


Base = declarative_base()


# =====================================================
# USERS
# =====================================================

users = Table(
    "users",
    Base.metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "username",
        String(100),
        unique=True,
        nullable=False
    ),

    Column(
        "email",
        String(150),
        unique=True,
        nullable=False
    ),

    Column(
        "password",
        String(255),
        nullable=False
    ),

    Column(
        "phone",
        String(30),
        nullable=True
    ),

    Column(
        "age",
        Integer,
        nullable=True
    ),

    Column(
        "major",
        String(150),
        nullable=True
    ),

    Column(
        "created_at",
        DateTime,
        default=datetime.utcnow,
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    ),

    # Soft Delete
    Column(
        "deleted_at",
        DateTime,
        nullable=True
    )
)


# =====================================================
# SKILLS
# =====================================================

skills = Table(
    "skills",
    Base.metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "name",
        String(100),
        unique=True,
        nullable=False
    ),

    Column(
        "description",
        Text,
        nullable=True
    ),

    Column(
        "created_at",
        DateTime,
        default=datetime.utcnow,
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )
)


# =====================================================
# USER SKILLS
# =====================================================

user_skills = Table(
    "user_skills",
    Base.metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "user_id",
        Integer,
        ForeignKey("users.id"),
        nullable=False
    ),

    Column(
        "skill_id",
        Integer,
        ForeignKey("skills.id"),
        nullable=False
    ),

    Column(
        "proficiency_level",
        String(20),
        nullable=False
    ),

    Column(
        "created_at",
        DateTime,
        default=datetime.utcnow,
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )
)


# =====================================================
# COURSES
# =====================================================

courses = Table(
    "courses",
    Base.metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "title",
        String(200),
        nullable=False
    ),

    Column(
        "description",
        Text,
        nullable=False
    ),

    Column(
        "instructor",
        String(150),
        nullable=False
    ),

    Column(
        "skill_requirements",
        Text,
        nullable=True
    ),

    Column(
        "created_at",
        DateTime,
        default=datetime.utcnow,
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )
)


# =====================================================
# COURSE VECTORS
# =====================================================

course_vectors = Table(
    "course_vectors",
    Base.metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "course_id",
        Integer,
        ForeignKey("courses.id"),
        nullable=False
    ),

    Column(
        "embedding_vector",
        Text,
        nullable=True
    ),

    Column(
        "created_at",
        DateTime,
        default=datetime.utcnow,
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )
)
# =====================================================
# ENROLLMENTS
# =====================================================

enrollments = Table(
    "enrollments",
    Base.metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "user_id",
        Integer,
        ForeignKey("users.id"),
        nullable=False
    ),

    Column(
        "course_id",
        Integer,
        ForeignKey("courses.id"),
        nullable=False
    ),

    Column(
        "enrolled_at",
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )
)