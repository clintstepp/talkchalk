from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
import jwt
import os
from dotenv import load_dotenv


load_dotenv()

SECRET_KEY = os.getenv("FASTAPI_SECRET_KEY", "no secret given")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

app = FastAPI()


def verify_token(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS512"])
        return payload
    except Exception as e:
        print(f"Token verification failed: {e}")
        raise HTTPException(status_code=401, detail="Invalid token")


@app.get("/protected-endpoint", tags=["Protected"])
async def protected_endpoint(current_user: BaseModel = Depends(verify_token)):
    return {"message": "You have access!"}
