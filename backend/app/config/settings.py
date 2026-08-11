import os

# Configs & Constants
COSINE_WEIGHT = 0.35
MCDM_WEIGHT = 0.65

# API Configs
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000,*").split(",")
