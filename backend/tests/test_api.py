import io
import pytest
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "OSINT_FRS_CORE"

def test_engines():
    response = client.get("/api/engines")
    assert response.status_code == 200
    data = response.json()
    assert "engines" in data
    assert len(data["engines"]) >= 5
    engine_names = [e["engine"] for e in data["engines"]]
    assert "PimEyes" in engine_names
    assert "FaceCheck.ID" in engine_names

def test_search_face_valid():
    # Create synthetic test RGB image
    img = Image.new("RGB", (200, 200), color=(200, 150, 130))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    image_bytes = buf.getvalue()

    response = client.post(
        "/api/search",
        files={"file": ("test_avatar.jpg", image_bytes, "image/jpeg")}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    assert "meta" in res_data
    assert "detected_face" in res_data
    assert "intelligence" in res_data
    assert len(res_data["intelligence"]["internal_matches"]) > 0
    assert len(res_data["intelligence"]["osint_engines"]) > 0

def test_search_invalid_filetype():
    response = client.post(
        "/api/search",
        files={"file": ("test.txt", b"plain text", "text/plain")}
    )
    assert response.status_code == 400
