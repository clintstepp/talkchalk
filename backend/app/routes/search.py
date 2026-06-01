import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from supabase.client import Client
from typing import Optional, List
from app.schemas.response_schemas import IndoorLocation, RouteDropDown
from app.routes.utils import verify_token

router = APIRouter()


def get_db():
    from app.main import get_supabase_client

    return get_supabase_client()


@router.get("/gym_search", tags=["Protected"], response_model=List[IndoorLocation])
async def gym_search(
    location_name: str,
    region: Optional[str] = None,
    db: Client = Depends(get_db),
    current_user: BaseModel = Depends(verify_token),
):
    location_name = location_name.strip().lower()
    query = (
        db.table("indoor_locations")
        .select("location_name, region, location_id")
        .ilike("location_name", f"%{location_name}%")
    )
    if region is not None:
        region = region.strip().lower()
        query = query.ilike("region", f"%{region}%")
    data = query.limit(50).execute()
    data_json = json.loads(data.model_dump_json())
    data_entries = data_json["data"]
    if not data_entries:
        raise HTTPException(
            status_code=404, detail="No data found for the given query."
        )
    return [
        {
            "location_name": res["location_name"],
            "region": res["region"].capitalize(),
            "location_id": res["location_id"],
        }
        for res in data_entries
    ]


@router.get("/route_search", tags=["Protected"], response_model=List[RouteDropDown])
async def route_search(
    route_name: Optional[str] = None,
    area: Optional[str] = None,
    db: Client = Depends(get_db),
    current_user: BaseModel = Depends(verify_token),
):
    route_name = route_name.strip().lower()
    query = db.table("routes").select("route_name, grade, area, boulder, route_id")
    if route_name is None and area is None:
        raise HTTPException(status_code=404, detail="No input given")
    if route_name is not None:
        route_name = route_name.strip()
        query = query.ilike("route_name", f"%{route_name}%")
    if area is not None:
        area = area.strip()
        query = query.ilike("area", f"%{area}%")
    data = query.limit(50).execute()
    data_json = json.loads(data.model_dump_json())
    data_entries = data_json["data"]
    if not data_entries:
        raise HTTPException(
            status_code=404, detail="No data found for the given query."
        )
    return [
        {
            "route_name": res["route_name"].capitalize(),
            "area": res["area"].capitalize(),
            "route_id": res["route_id"],
            "grade": res["grade"],
            "boulder": res["boulder"],
        }
        for res in data_entries
    ]
