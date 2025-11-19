"""Quick check to validate `config_image.json` for Tencent COS uploads.

Usage:
    python scripts/test_cos_config.py [path/to/config_image.json]

The script will:
  1. Ensure required fields are present.
  2. Attempt to upload a tiny test object to the configured bucket.
  3. Delete the test object afterward.

Prerequisites:
    pip install cos-python-sdk-v5
"""

from __future__ import annotations

import argparse
import json
import sys
import tempfile
import time
from pathlib import Path
from typing import Any, Dict

try:
  from qcloud_cos import CosConfig, CosS3Client  # type: ignore
  from qcloud_cos.cos_exception import CosServiceError, CosClientError  # type: ignore
except ImportError:  # pragma: no cover - helper message only
  print("Please install cos-python-sdk-v5 first: pip install cos-python-sdk-v5", file=sys.stderr)
  sys.exit(1)


REQUIRED_KEYS = ["secretId", "secretKey", "bucket", "region"]


def load_config(path: Path) -> Dict[str, Any]:
  with path.open("r", encoding="utf-8") as file:
    return json.load(file)


def validate_required_fields(config: Dict[str, Any]) -> None:
  missing = [key for key in REQUIRED_KEYS if not config.get(key)]
  if missing:
    raise ValueError(f"Missing required config fields: {', '.join(missing)}")


def run_upload_check(config: Dict[str, Any]) -> None:
  cos_config = CosConfig(
    Region=config["region"],
    SecretId=config["secretId"],
    SecretKey=config["secretKey"],
    Scheme=(config.get("protocol") or "https")
  )

  client = CosS3Client(cos_config)

  timestamp = int(time.time())
  test_key = (config.get("storagePath") or "").rstrip("/")
  if test_key:
    test_key = f"{test_key}/"
  test_key = f"{test_key}cos-config-check-{timestamp}.txt"

  test_body = b"wx-md config connectivity test\n"

  print(f"Uploading test object to cos://{config['bucket']}/{test_key} ...")
  client.put_object(
    Bucket=config["bucket"],
    Body=test_body,
    Key=test_key,
  )

  print("Verifying object exists ...")
  client.head_object(Bucket=config["bucket"], Key=test_key)

  print("Cleaning up test object ...")
  client.delete_object(Bucket=config["bucket"], Key=test_key)

  print("Success: COS credentials and bucket configuration appear to be working.")


def main() -> int:
  parser = argparse.ArgumentParser(description="Validate Tencent COS image config.")
  parser.add_argument(
    "config_path",
    nargs="?",
    default=Path(__file__).resolve().parents[1] / "config_image.json",
    type=Path,
    help="Path to config_image.json (default: project root)",
  )

  args = parser.parse_args()
  config_path: Path = args.config_path

  if not config_path.exists():
    print(f"Config file not found: {config_path}", file=sys.stderr)
    return 1

  try:
    config = load_config(config_path)
    validate_required_fields(config)
    run_upload_check(config)
  except (ValueError, CosServiceError, CosClientError) as error:
    print(f"Config validation failed: {error}", file=sys.stderr)
    return 2
  except Exception as error:  # pragma: no cover - unexpected failure
    print(f"Unexpected error: {error}", file=sys.stderr)
    return 3

  return 0


if __name__ == "__main__":
  sys.exit(main())

