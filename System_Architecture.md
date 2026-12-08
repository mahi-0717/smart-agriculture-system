# Nexus Ag - Smart Agriculture System
## System Architecture Overview

**Frontend:**
- Vite + React + TypeScript
- Styling: Tailwind CSS for ultra-modern glassmorphic UI.
- State Management: Zustand (with `persist` to simulate local DB).
- Animation & Visualization: Framer Motion and Recharts for "dashing" visual aesthetics.

**Backend (Python / FastAPI + MongoDB):**
*(Note: As this environment only serves the built Vite app, the backend below is provided as documentation and architecture design but the app simulates these via Zustand in the browser).*

**Authentication Flow:**
1. Client sends `email` & `password` to `/api/v1/auth/login`.
2. Backend verifies credentials against MongoDB (hashed with `bcrypt`).
3. Backend issues a stateless JWT token (e.g., PyJWT) valid for 24 hours.
4. Client stores the token locally and attaches `Authorization: Bearer <token>` to all subsequent requests.
5. FastAPI middleware intercepts requests, decodes JWT, and attaches the user object to `request.state.user`.

---

## Database Schema Design (Mongoose / Beanie equivalent)

```python
# User Schema
class User(Document):
    name: str
    email: Indexed(str, unique=True)
    password_hash: str
    role: str = "farmer" # 'farmer' or 'admin'
    farm_name: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Crop Schema
class Crop(Document):
    user_id: PydanticObjectId
    name: str
    type: str
    health_status: str # Excellent, Good, Fair, Poor, Critical
    water_requirement: int # L/day
    location: str
    expected_yield: float # Tons
    moisture_level: float # %
    planted_date: datetime

# Water Log Schema
class WaterLog(Document):
    user_id: PydanticObjectId
    crop_id: PydanticObjectId
    amount: float # Liters
    date: datetime = Field(default_factory=datetime.utcnow)
    method: str # Drip, Sprinkler, Manual, Flood
    notes: Optional[str] = None
```

---

## API Endpoints List

**Auth Routes**
- `POST /api/v1/auth/register` - Create new operator.
- `POST /api/v1/auth/login` - Authenticate & receive JWT.

**Crop Routes (Protected)**
- `GET /api/v1/crops` - List all crops for user.
- `POST /api/v1/crops` - Initialize new crop entity.
- `PUT /api/v1/crops/{id}` - Update crop status/details.
- `DELETE /api/v1/crops/{id}` - Eradicate crop record.

**Irrigation Routes (Protected)**
- `GET /api/v1/irrigation` - Retrieve water usage logs.
- `POST /api/v1/irrigation` - Execute manual watering flow.
- `GET /api/v1/irrigation/stats` - Get aggregated 7-day usage.

---

## Backend Implementation (Python - FastAPI)

Below is the absolute limit of modern Python API architecture using FastAPI, Beanie (async MongoDB), and JWT.

```python
# main.py
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from pydantic import BaseModel
import jwt
from datetime import datetime, timedelta
from passlib.context import CryptContext

app = FastAPI(title="Nexus Ag API", version="2.4.0")
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "NEXUS_ULTRA_SECURE_KEY"
ALGORITHM = "HS256"

# -- Models Omitted for Brevity (See Schema section) --

@app.on_event("startup")
async def startup_db_client():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    await init_beanie(database=client.nexus_ag, document_models=[User, Crop, WaterLog])

# JWT Auth Dependency
async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    user = await User.get(user_id)
    if user is None:
        raise credentials_exception
    return user

@app.post("/api/v1/auth/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await User.find_one(User.email == form_data.username)
    if not user or not pwd_context.verify(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Invalid Credentials")
    
    access_token_expires = timedelta(hours=24)
    expire = datetime.utcnow() + access_token_expires
    to_encode = {"sub": str(user.id), "exp": expire}
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return {"access_token": encoded_jwt, "token_type": "bearer"}

@app.get("/api/v1/crops")
async def get_crops(current_user: User = Depends(get_current_user)):
    return await Crop.find(Crop.user_id == current_user.id).to_list()

@app.post("/api/v1/irrigation")
async def log_water(log: WaterLogCreate, current_user: User = Depends(get_current_user)):
    new_log = WaterLog(**log.dict(), user_id=current_user.id)
    await new_log.insert()
    return new_log
```

---

## Step-by-step Setup Instructions

1. Clone repository.
2. Ensure MongoDB is running on port `27017`.
3. Set up Python virtual environment: `python -m venv venv && source venv/bin/activate`
4. Install backend dependencies: `pip install fastapi uvicorn motor beanie pydantic[email] passlib[bcrypt] pyjwt`
5. Run Backend: `uvicorn main:app --reload`
6. Install frontend: `cd frontend && npm install`
7. Run Frontend: `npm run dev`

---

## Advanced Improvements (Real-World Enhancements)

1. **IoT Sensor Integration (MQTT):** Replace manual moisture entries with direct streams from LoRaWAN soil moisture sensors utilizing Eclipse Mosquitto broker.
2. **AI Predictive Modeling:** Use TensorFlow to predict optimal harvest windows and yield estimates based on historic temperature, humidity, and precipitation data (from an external API like OpenWeather).
3. **Geospatial Mapping (GIS):** Integrate Leaflet or Mapbox to provide an actual bird's-eye view polygon mapping of fields.
4. **Automated Relay Control:** Send HTTP callbacks to ESP32 microcontrollers attached to solenoid valves to trigger physical irrigation based on AI suggestions.
5. **Microservices Architecture:** Split the monolithic FastAPI into dedicated `AuthService`, `TelemetryService`, and `CommandService` deployed on Kubernetes.
