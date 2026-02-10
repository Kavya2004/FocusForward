from pydantic import BaseModel

class EngagementVector(BaseModel):
    typing: float
    idle: float
    gaze: float
    errors: float
    head: float
