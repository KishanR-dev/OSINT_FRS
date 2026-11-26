import time
import base64
import io
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from app.face_detector import preprocess_image, detect_faces_simple
from app.osint_engine import query_internal_and_osint, generate_direct_osint_links

app = FastAPI(
    title="OSINT Face Recognition & Search (FRS)",
    description="High-performance, bloat-free internal API for reverse face search & OSINT intelligence",
    version="1.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "OSINT_FRS_CORE",
        "timestamp": int(time.time()),
        "version": "1.1.0"
    }

@app.get("/api/engines")
async def get_osint_engines():
    """Returns active OSINT search engines and external face verification resources."""
    return {"engines": generate_direct_osint_links()}

@app.post("/api/search")
async def search_face(file: UploadFile = File(...)):
    """
    Primary endpoint: Takes face image, extracts biometric face features,
    performs automated reverse web image correlation, and queries internal leak datasets.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Provided file must be an image.")

    content = await file.read()
    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image size exceeds 15MB limit.")

    start_t = time.perf_counter()

    try:
        pil_img, (w, h) = preprocess_image(content)
        detected_faces = detect_faces_simple(pil_img)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Image processing failed: {str(e)}")

    embedding = detected_faces[0]["embedding"] if detected_faces else None
    
    # Run automated reverse search & intelligence correlation
    intel_results = await query_internal_and_osint(content, embedding, filename=file.filename or "target.jpg")
    elapsed_ms = round((time.perf_counter() - start_t) * 1000, 2)

    # Convert thumbnail of cropped face for preview
    buffered = io.BytesIO()
    box = detected_faces[0]["box"] if detected_faces else [0, 0, w, h]
    face_crop = pil_img.crop(box)
    face_crop.save(buffered, format="JPEG", quality=85)
    crop_b64 = base64.b64encode(buffered.getvalue()).decode("utf-8")

    return {
        "status": "success",
        "meta": {
            "image_dimensions": [w, h],
            "execution_time_ms": elapsed_ms,
            "detected_faces_count": len(detected_faces)
        },
        "detected_face": {
            "box": box,
            "confidence": detected_faces[0]["confidence"] if detected_faces else 0.0,
            "crop_base64": f"data:image/jpeg;base64,{crop_b64}"
        },
        "intelligence": intel_results
    }
