import re
import uuid
from fastapi import APIRouter, File, HTTPException, Depends, UploadFile
from pydantic import BaseModel
from supabase.client import Client
import json
import bcrypt
from postgrest.exceptions import APIError
from app.schemas.request_schemas import (
    UserBase,
    ProviderUserBase,
    OutdoorLocation,
    UserDetails,
)
from app.schemas.response_schemas import UserResponse, EnrollResponse, PhotoURL
from app.routes.utils import verify_token

router = APIRouter()


def get_db():
    from app.main import get_supabase_client

    return get_supabase_client()


@router.post("/register", status_code=201, response_model=UserResponse)
async def register_user(user: UserBase, db: Client = Depends(get_db)):
    hashed_password = get_password_hash(user.password)
    row = {
        "email": user.email,
        "password": hashed_password,
        "auth_type": user.auth_type,
    }
    try:
        data, error = db.table("users").insert(row).execute()
        if not data:
            raise HTTPException(
                status_code=400, detail=str("Invalid email or password. Please retry")
            )
        return {
            "userId": data[1][0]["id"],
            "email": data[1][0]["email"],
            "auth_type": data[1][0]["auth_type"],
            "enrolled": False,
        }
    except APIError as e:
        if "23505" in str(e):
            raise HTTPException(status_code=400, detail="Email already exists")


@router.post("/login", response_model=UserResponse)
async def login_user(user: UserBase, db: Client = Depends(get_db)):
    data = (
        db.table("users")
        .select("*")
        .eq("email", user.email)
        .eq("auth_type", user.auth_type)
        .execute()
    )
    data_json = json.loads(data.model_dump_json())
    data_entries = data_json["data"]
    if not data_entries:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    stored_user = data_entries[0]
    if user.auth_type == "password":
        if not bcrypt.checkpw(
            user.password.encode("utf-8"), stored_user["password"].encode("utf-8")
        ):
            raise HTTPException(status_code=401, detail="Invalid username or password")
    return {
        "userId": stored_user["id"],
        "email": stored_user["email"],
        "auth_type": stored_user["auth_type"],
        "enrolled": stored_user["enrolled"],
        "firstName": stored_user["first_name"],
        "profilePictureURL": stored_user["profile_picture_url"],
        "boulderGradePreference": stored_user["boulder_grade_preference"],
        "sportGradePreference": stored_user["sport_grade_preference"],
    }


@router.post("/enroll", tags=["Protected"], response_model=EnrollResponse)
async def enroll_user(
    data: UserDetails,
    db: Client = Depends(get_db),
    current_user: BaseModel = Depends(verify_token),
):
    data_dict = data.model_dump()

    # Function to convert OutdoorLocation object to dictionary compatible with 'outdoor_locations' table schema
    def location_to_dict(location: OutdoorLocation) -> dict:
        return {
            "location_id": location.location_id,
            "location_name": location.location_name,
            "lat": location.metadata.lat,
            "lng": location.metadata.lng,
            "total_climbs": location.total_climbs,
            "county": location.county,
            "state": location.state,
            "country": location.country,
        }

    # Step 1: Upsert locations into 'outdoor_locations' table
    all_locations = data.locations_visited + data.locations_interested
    locations_data = [location_to_dict(loc) for loc in all_locations]
    db.table("outdoor_locations").upsert(locations_data).execute()

    # Step 2: Insert user's locations into 'user_outdoor_locations' table
    user_outdoor_locations_data = []
    for loc in data.locations_visited:
        user_outdoor_locations_data.append(
            {
                "user_id": data.user_id,
                "location_id": loc.location_id,
                "visits": True,
                "interested": True,
            }
        )
    for loc in data.locations_interested:
        user_outdoor_locations_data.append(
            {
                "user_id": data.user_id,
                "location_id": loc.location_id,
                "visits": False,
                "interested": True,
            }
        )
    db.table("user_outdoor_locations").upsert(user_outdoor_locations_data).execute()

    user_indoor_locations_data = [
        {
            "user_id": data.user_id,
            "location_id": loc_id,
            "visits": True,
            "interested": True,
        }
        for loc_id in data.climbing_gyms
    ]
    db.table("user_indoor_locations").upsert(user_indoor_locations_data).execute()

    # Step 3: Prepare and insert other user details into 'user_details' table
    data_dict.pop("locations_visited")
    data_dict.pop("locations_interested")
    data_dict.pop("climbing_gyms")
    profile_picture_URL = data_dict.pop("profile_picture_URL")
    data_dict_snake_case = {camel_to_snake(k): v for k, v in data_dict.items()}
    db.table("user_details").insert(data_dict_snake_case).execute()

    # Step 4: Update the 'users' table with profile picture URL, first name and enrollment status
    user_update_data = {
        "first_name": data.first_name,
        "profile_picture_url": profile_picture_URL,
        "enrolled": True,
        "boulder_grade_preference": data.boulder_grading,
        "sport_grade_preference": data.sport_grading,
    }
    db.table("users").update(user_update_data).eq("id", data.user_id).execute()

    return {
        "firstName": data.first_name,
        "profilePictureURL": profile_picture_URL,
        "enrolled": True,
        "boulderGradePreference": data.boulder_grading,
        "sportGradePreference": data.sport_grading,
    }


@router.post("/upload-profile-photo", response_model=PhotoURL)
async def upload_profile_photo(
    profile_picture: UploadFile = File(None),
    db: Client = Depends(get_db),
):
    # 1. Read the file
    file_data = await profile_picture.read()

    # Generate a unique identifier for the file (you may use the user's ID or other unique value)
    unique_file_id = str(uuid.uuid4())

    # 3. Upload the file to Supabase
    path = f"profile_pictures/{unique_file_id}"
    response = db.storage.from_("profile-pictures").upload(path, file_data)
    if response.status_code != 200:
        raise HTTPException(status_code=400, detail="Failed to upload profile picture")

    # Create a signed URL with an expiration time
    expiry_duration = 30 * 24 * 60 * 60  # 30 days in seconds
    signed_url_response = db.storage.from_("profile-pictures").create_signed_url(
        path, expiry_duration
    )

    # Extract the signed URL from the response
    signed_url = signed_url_response["signedURL"]

    # Return the signed URL to the frontend
    return {"photo_url": signed_url}


@router.post("/retrieve-provider-user-data", response_model=UserResponse)
async def retrieve_provider_user_data(
    data: ProviderUserBase,
    db: Client = Depends(get_db),
):
    db_data = {
        "email": data.email,
        "auth_type": data.auth_type,
        "profile_picture_url": data.profile_picture_URL,
        "first_name": data.first_name,
    }

    response = (
        db.table("users")
        .select("*")
        .eq("email", db_data["email"])
        .eq("auth_type", db_data["auth_type"])
        .execute()
    )
    record_json = json.loads(response.model_dump_json())
    data_entries = record_json["data"]
    if len(data_entries) > 0:
        data_entry = record_json["data"][0]
    else:
        # If the record doesn't exist, insert it
        response = (
            db.table("users").insert([db_data], returning="representation").execute()
        )
        record_json = json.loads(response.model_dump_json())
        data_entry = record_json["data"][0]

    return {
        "userId": data_entry["id"],
        "email": data_entry["email"],
        "auth_type": data_entry["auth_type"],
        "enrolled": data_entry["enrolled"],
        "firstName": data_entry["first_name"],
        "profilePictureURL": data_entry["profile_picture_url"],
        "boulderGradePreference": data_entry["boulder_grade_preference"],
        "sportGradePreference": data_entry["sport_grade_preference"],
    }


def get_password_hash(password: str):
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=12)).decode(
        "utf-8"
    )


def camel_to_snake(name):
    s1 = re.sub("(.)([A-Z][a-z]+)", r"\1_\2", name)
    return re.sub("([a-z0-9])([A-Z])", r"\1_\2", s1).lower()
