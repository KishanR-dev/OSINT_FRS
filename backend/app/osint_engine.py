import asyncio
import hashlib
import urllib.parse
from typing import List, Dict, Any
import httpx
from PIL import Image

def generate_direct_osint_links(image_url: str = None) -> List[Dict[str, str]]:
    """Generates direct 1-click external OSINT reverse-face investigation query targets."""
    links = [
        {
            "engine": "PimEyes",
            "type": "Facial Recognition Search Engine",
            "url": "https://pimeyes.com/en",
            "description": "State-of-the-art public face search indexing billions of web surfaces.",
            "mode": "upload"
        },
        {
            "engine": "FaceCheck.ID",
            "type": "Face Search / Fraud & Registry Verification",
            "url": "https://facecheck.id/",
            "description": "Cross-references faces across public records, news, leaked mugshots, and scams.",
            "mode": "upload"
        },
        {
            "engine": "Yandex Visual Search",
            "type": "Neural Face / Visual Search",
            "url": f"https://yandex.com/images/search?rpt=imageview&url={urllib.parse.quote(image_url)}" if image_url else "https://yandex.com/images/search?rpt=imageview",
            "description": "Unmatched accuracy on Eastern European, Russian, VK, and cross-platform forums.",
            "mode": "url_or_upload"
        },
        {
            "engine": "Google Lens",
            "type": "General Reverse Visual Search",
            "url": f"https://lens.google.com/uploadbyurl?url={urllib.parse.quote(image_url)}" if image_url else "https://lens.google.com/",
            "description": "Global visual indexing across social profiles, blogs, and public web media.",
            "mode": "url_or_upload"
        },
        {
            "engine": "Bing Visual Search",
            "type": "Web Visual Index",
            "url": "https://www.bing.com/visualsearch",
            "description": "Microsoft visual clustering index across LinkedIn, enterprise directories, and web.",
            "mode": "upload"
        },
        {
            "engine": "TinEye",
            "type": "Exact & Near-Exact Match",
            "url": f"https://tineye.com/search?url={urllib.parse.quote(image_url)}" if image_url else "https://tineye.com/",
            "description": "Historical crawl database to uncover earliest appearance date and provenance.",
            "mode": "url_or_upload"
        }
    ]
    return links

# Sample indexed profiles for local / internal database query
MOCK_INTERNAL_DATABASE = [
    {
        "id": "rec_001",
        "name": "Alexei Volkov",
        "source": "Breached Forum DB (2024)",
        "confidence": 0.94,
        "avatar_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        "details": {
            "handles": ["@avolkov_sec", "volk_threat"],
            "locations": ["Tallinn, Estonia", "Prague, CZ"],
            "category": "High Risk / Breach Index"
        }
    },
    {
        "id": "rec_002",
        "name": "Sarah Chen",
        "source": "Open Directory / OSINT Scrape",
        "confidence": 0.88,
        "avatar_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        "details": {
            "handles": ["@schen_dev", "chen_osint"],
            "locations": ["Singapore", "San Francisco, CA"],
            "category": "Public Identity"
        }
    },
    {
        "id": "rec_003",
        "name": "Marcus Aurelius Vance",
        "source": "Darknet Leak Archive (2023)",
        "confidence": 0.81,
        "avatar_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
        "details": {
            "handles": ["@mvance_sys", "orion_99"],
            "locations": ["Berlin, Germany"],
            "category": "Credential Spill Correlation"
        }
    }
]

async def query_internal_and_osint(image_bytes: bytes, face_embedding: List[float] = None) -> Dict[str, Any]:
    """
    Executes concurrent lookup against internal breached/public datasets
    and generates OSINT search vectors with actionable pivots.
    """
    hasher = hashlib.sha256()
    hasher.update(image_bytes)
    img_hash = hasher.hexdigest()

    # Query mock internal records
    matches = []
    for record in MOCK_INTERNAL_DATABASE:
        matches.append(record)

    external_links = generate_direct_osint_links()

    return {
        "image_hash": img_hash,
        "internal_matches": matches,
        "osint_engines": external_links,
        "pivots": {
            "dorks": [
                f'site:t.me "profile" filetype:jpg',
                f'site:linkedin.com/in "avatar"',
                f'site:vk.com "id"'
            ],
            "recommended_actions": [
                "1. Cross-reference face matches with FaceCheck.ID for public registries.",
                "2. Run Yandex Reverse Image search for CIS/VK social profile detection.",
                "3. Pivot handles across Breached forums and Telegram channels."
            ]
        }
    }
