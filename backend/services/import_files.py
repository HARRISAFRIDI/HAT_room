"""Reading one import file, sent either in the request or via temporary storage."""

from fastapi import UploadFile

from core.errors import bad_request
from services import storage_service

# Each file must be under 5 MB. Files up to ~4 MB come in the request body; bigger
# ones are uploaded to storage first (Vercel caps request bodies at ~4.5 MB).
MAX_FILE_MB = 5
MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024


def _check(name: str, size: int) -> None:
    if size >= MAX_FILE_BYTES:
        raise bad_request(
            f"{name} is {size / 1024 / 1024:.1f} MB. Each file must be under {MAX_FILE_MB} MB."
        )


async def read_one(
    upload: UploadFile | None, storage_path: str | None, default_name: str
) -> tuple[str, bytes] | None:
    """(filename, bytes) from an uploaded file or a storage path; None when neither is given."""
    if upload is not None:
        name = upload.filename or default_name
        data = await upload.read(MAX_FILE_BYTES)
        _check(name, len(data))
        return name, data
    if storage_path:
        name = storage_path.rsplit("/", 1)[-1]
        data = await storage_service.download_import(storage_path, MAX_FILE_BYTES)
        _check(name, len(data))
        return name, data
    return None


async def require_one(
    upload: UploadFile | None, storage_path: str | None, default_name: str
) -> tuple[str, bytes]:
    got = await read_one(upload, storage_path, default_name)
    if got is None:
        raise bad_request("Choose a file to import.")
    return got
