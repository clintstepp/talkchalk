from app.schemas.utils import CamelModel, DeCamelModel
from datetime import datetime
from typing import List, Optional


class UserResponse(CamelModel):
    userId: int
    email: str
    auth_type: str
    enrolled: bool
    profile_picture_URL: Optional[str] = ""
    boulder_grade_preference: Optional[str] = ""
    sport_grade_preference: Optional[str] = ""
    first_name: Optional[str] = ""


class EnrollResponse(CamelModel):
    first_name: str
    profile_picture_URL: str
    enrolled: bool
    boulder_grade_preference: Optional[str] = ""
    sport_grade_preference: Optional[str] = ""


class Route(CamelModel):
    route_id: int
    route_name: str
    grade: int
    area: str
    area_lng: float
    area_lat: float
    trad: bool
    top_rope: bool
    boulder: bool
    sport: bool


class UserRoute(Route):
    description: str
    timestamp: datetime


class IndoorLocation(CamelModel):
    location_name: str
    region: str
    location_id: int


class RouteDropDown(CamelModel):
    route_name: str
    area: str
    route_id: int
    grade: int
    boulder: bool


class PhotoURL(CamelModel):
    photo_url: str
