import os
import json
import urllib.request
import urllib.error
from pathlib import Path
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env", override=False)


class ImageEngine:
    def __init__(self):
        self.account_id = os.getenv("CLOUDFLARE_ACCOUNT_ID", "").strip()
        self.api_token = os.getenv("CLOUDFLARE_API_TOKEN", "").strip()
        self.model = "@cf/black-forest-labs/flux-1-schnell"

        if not self.account_id or not self.api_token:
            raise RuntimeError("Cloudflare credentials are missing from .env")

    def generate(self, prompt, aspect_ratio="1:1"):
        if not isinstance(prompt, str) or not prompt.strip():
            raise ValueError("Image prompt cannot be empty.")

        if len(prompt) > 2048:
            raise ValueError("Prompt must be 2048 characters or fewer.")

        allowed = {
            "1:1", "3:2", "2:3", "4:3",
            "3:4", "16:9", "9:16", "21:9"
        }

        if aspect_ratio not in allowed:
            raise ValueError("Invalid aspect ratio.")

        url = (
            "https://api.cloudflare.com/client/v4/accounts/"
            + self.account_id
            + "/ai/run/"
            + self.model
        )

        payload = {
            "prompt": prompt.strip(),
            "steps": 4
        }

        request = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": "Bearer " + self.api_token
            },
            method="POST"
        )

        try:
            with urllib.request.urlopen(request, timeout=240) as response:
                result = json.loads(response.read().decode("utf-8"))

        except urllib.error.HTTPError as error:
            details = error.read().decode("utf-8", errors="replace")
            raise RuntimeError(
                f"Cloudflare HTTP {error.code}: {details[:2000]}"
            ) from error

        except urllib.error.URLError as error:
            raise RuntimeError(
                f"Cloudflare connection failed: {error}"
            ) from error

        image_data = result.get("result", {}).get("image")

        if not image_data:
            raise RuntimeError(
                "Cloudflare returned no image: " + json.dumps(result)[:2000]
            )

        return {
            "image_base64": image_data,
            "mime_type": "image/jpeg",
            "model": self.model,
            "prompt": prompt.strip()
        }
