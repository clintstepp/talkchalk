import re
from typing import List
import uuid
from fastapi import APIRouter, File, HTTPException, Depends, UploadFile
from pydantic import BaseModel
from supabase.client import Client
import json
from app.schemas.request_schemas import RouteDetails
from app.schemas.response_schemas import Route, UserRoute
from app.cache.utils import get_cache, set_cache
from app.routes.utils import verify_token

router = APIRouter()


def get_db():
    from app.main import get_supabase_client

    return get_supabase_client()


@router.get("/get-route", tags=["Protected"], response_model=Route)
async def get_route_by_id(
    route_id: str,
    db: Client = Depends(get_db),
    current_user: BaseModel = Depends(verify_token),
):
    response = (
        db.table("routes").select("*").eq("route_id", route_id).single().execute()
    )
    return response.data


@router.post("/insert-route", tags=["Protected"])
async def insert_route(
    data: RouteDetails,
    db: Client = Depends(get_db),
    current_user: BaseModel = Depends(verify_token),
):
    try:
        # Insert the new route into the database
        response = (
            db.table("user_routes").insert(data, returning="representation").execute()
        )
        record_json = json.loads(response.model_dump_json())
        insert_timestamp = record_json["data"][0]["timestamp"]
        cache_key = get_cache_key("user-routes", data.user_id)

        cached_data_str = await get_cache(cache_key)
        cached_data = json.loads(cached_data_str) if cached_data_str else []

        if cached_data:
            new_route = await get_route_by_id(data.route, db)
            new_route["description"] = data.description
            new_route["timestamp"] = insert_timestamp.isoformat()
            cached_data.insert(0, new_route)
            await set_cache(cache_key, json.dumps(cached_data), expire=60)

        return {"routeId": data.route}
    except Exception as e:
        print(f"An error occurred: {e}")
        return {"error": "An error occurred while inserting the route"}


@router.delete(
    "/user/{user_id}/delete-route/{route_id}", tags=["Protected"], response_model=bool
)
async def delete_user_route(
    user_id: str,
    route_id: str,
    db: Client = Depends(get_db),
    current_user: BaseModel = Depends(verify_token),
):
    response = (
        db.table("user_routes")
        .delete()
        .eq("user_id", user_id)
        .eq("route_id", route_id)
        .execute()
    )
    if response.data:
        cache_key = get_cache_key("user-routes", user_id)
        cached_data = await get_cache(cache_key)
        if cached_data:
            json_cache = json.loads(cached_data)
            transformed_data = [d for d in json_cache if d["route_id"] != int(route_id)]
            await set_cache(cache_key, json.dumps(transformed_data), expire=60)
        return True
    else:
        raise HTTPException(
            status_code=404, detail="Route not found. Please refresh the page"
        )


@router.get(
    "/user/{user_id}/routes", tags=["Protected"], response_model=List[UserRoute]
)
async def get_user_routes(
    user_id: str,
    db: Client = Depends(get_db),
    current_user: BaseModel = Depends(verify_token),
):
    cache_key = get_cache_key("user-routes", user_id)

    try:
        # Try to get data from cache
        cached_data = await get_cache(cache_key)
        if cached_data:
            return json.loads(cached_data)

        # If not in cache, fetch data and transform it
        response = (
            db.table("user_routes")
            .select(
                "route_id, description, timestamp, routes(route_name, grade, area, area_lng, area_lat, trad, top_rope, boulder, sport)"
            )
            .eq("user_id", user_id)
            .order("timestamp", desc=True)
            .execute()
        )
        data_json = json.loads(response.model_dump_json())["data"]
        transform = lambda item: {
            "route_id": item["route_id"],
            "description": item["description"],
            "timestamp": item["timestamp"],
            **item["routes"],
        }
        transformed_data = list(map(transform, data_json))

        # Store the transformed data in cache
        await set_cache(cache_key, json.dumps(transformed_data), expire=60)
        return transformed_data if transformed_data else []
    except Exception as e:
        print(f"An error occurred: {e}")
        return []


def get_cache_key(prefix: str, user_id: str):
    return f"/{prefix}-{user_id}"


def camel_to_snake(name):
    s1 = re.sub("(.)([A-Z][a-z]+)", r"\1_\2", name)
    return re.sub("([a-z0-9])([A-Z])", r"\1_\2", s1).lower()
