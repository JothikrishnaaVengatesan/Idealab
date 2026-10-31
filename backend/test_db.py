
import asyncio
from sqlalchemy import text
from app.database import engine

async def main():
    try:
        async with engine.connect() as connection:
            result = await connection.execute(
                text("SELECT current_database(), current_user")
            )
            print("Database connection successful!")
            print(result.one())
    except Exception as error:
        print("Database connection failed:")
        print(type(error).__name__, str(error))
    finally:
        await engine.dispose()

asyncio.run(main())
