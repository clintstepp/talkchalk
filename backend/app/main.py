from app.routes import auth, search, routes
import os
from dotenv import load_dotenv
from fastapi import FastAPI
from supabase.client import create_client, Client
from fastapi.middleware.cors import CORSMiddleware
from app.cache.utils import set_redis
import redis.asyncio as redis


load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./test.db")
DATABASE_KEY = os.getenv("DATABASE_KEY", "no key given")

# Initialize the FastAPI app
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    # Adjust this to the appropriate origins
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["POST", "GET", "DELETE"],  # Adjust this to the appropriate methods
    allow_headers=["*"],  # Adjust this to the appropriate headers
)

# Initialize the database
supabase: Client = create_client(DATABASE_URL, DATABASE_KEY)


app.include_router(auth.router)
app.include_router(search.router)
app.include_router(routes.router)


@app.on_event("startup")
async def startup():
    redis_client = redis.Redis()
    await redis_client.ping()
    set_redis(redis_client)


# helper functions
def get_supabase_client():
    return supabase
