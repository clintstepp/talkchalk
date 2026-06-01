from app.schemas.utils import CamelModel, DeCamelModel
from datetime import datetime
from typing import List, Optional


class ProviderUserBase(DeCamelModel):
    email: str
    profile_picture_URL: str
    first_name: str
    auth_type: str


class UserBase(DeCamelModel):
    email: str
    password: str
    auth_type: str


class RouteDetails(DeCamelModel):
    route: int
    user_id: int
    description: Optional[str] = ""


class LocationMetadata(DeCamelModel):
    lat: float
    lng: float


class OutdoorLocation(DeCamelModel):
    location_name: str
    metadata: LocationMetadata
    total_climbs: int
    location_id: str
    county: str
    state: str
    country: str


class UserDetails(DeCamelModel):
    user_id: int
    first_name: str
    last_name: str
    birthdate: str
    gender: str
    profile_visibility: str
    profile_privacy: str
    posting_privacy: str
    profile_picture_URL: Optional[str] = ""
    bio: str
    years_climbed: int
    climbing_frequency: str
    climbing_experience: str
    boulder: bool
    boulder_grading: Optional[str] = ""
    boulder_max_grade: Optional[int] = None
    indoor_boulder: Optional[bool] = False
    outdoor_boulder: Optional[bool] = False
    deep_water_solo: Optional[bool] = False
    crash_pad_pount: Optional[int] = 0
    sport: bool
    sport_grading: Optional[str] = ""
    sport_max_grade: Optional[int] = None
    indoor_sport: Optional[bool] = False
    outdoor_sport: Optional[bool] = False
    lead: Optional[bool] = False
    trad: Optional[bool] = False
    multi_pitch: Optional[bool] = False
    big_wall: Optional[bool] = False
    free_solo: Optional[bool] = False
    occupation: bool
    indoor_routesetter: Optional[bool] = False
    outdoor_routesetter: Optional[bool] = False
    coach: Optional[bool] = False
    competitor: Optional[bool] = False
    influencer: Optional[bool] = False
    influencer_link: Optional[str] = ""
    commentator: Optional[bool] = False
    medical_professional: Optional[bool] = False
    industry: Optional[bool] = False
    crag_life: Optional[bool] = False
    locations_visited: List[OutdoorLocation]
    locations_interested: List[OutdoorLocation]
    climbing_gyms: List[int]

    class Config:
        from_attributes = True
