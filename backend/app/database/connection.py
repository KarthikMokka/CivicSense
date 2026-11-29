import os
import certifi
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME", "CivicSense")

if not MONGODB_URL:
    raise ValueError("MONGODB_URL is missing from the .env file")

client = MongoClient(
    MONGODB_URL,
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=10000
)

db = client[DATABASE_NAME]


def test_connection():
    client.admin.command("ping")
    return True