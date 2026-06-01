from pydantic import BaseModel
from humps import camelize, decamelize


def to_camel(string):
    return camelize(string)


def from_camel(string):
    return decamelize(string)


class CamelModel(BaseModel):
    class Config:
        alias_generator = to_camel
        populate_by_name = True


class DeCamelModel(BaseModel):
    class Config:
        alias_generator = from_camel
        populate_by_name = True
