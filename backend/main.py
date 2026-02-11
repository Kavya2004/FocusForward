from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .models import EngagementVector
from .scoring import engagement_score
from .decision import decide

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "Synthia backend running"}

@app.post("/analyze")
def analyze(v: EngagementVector):
    score = engagement_score(v)
    mode = decide(score)

    return {
        "score": score,
        "mode": mode
    }
