
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()

database_url = os.getenv("DATABASE_URL")

if not database_url:
    raise RuntimeError("DATABASE_URL is missing from .env")

engine = create_engine(
    database_url,
    connect_args={"connect_timeout": 10},
)

try:
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT current_database(), current_user, version()")
        )
        database, username, version = result.fetchone()

        print("Database connection successful!")
        print(f"Database: {database}")
        print(f"User: {username}")
        print(f"PostgreSQL: {version}")
except Exception as error:
    print(f"Database connection failed: {error}")
finally:
    engine.dispose()
