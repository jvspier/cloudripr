from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from starlette.responses import Response
from starlette.types import Scope

from cloudripr.errors import ApiError


_PLACEHOLDER = """<!doctype html>
<html><head><title>cloudripr</title></head>
<body><main style="font-family:sans-serif;padding:2em;max-width:40em">
<h1>Frontend not built</h1>
<p>The SPA assets are missing. Run <code>make build-web</code> or install from a
release that bundles <code>web_dist/</code>.</p>
</main></body></html>
"""


# The app page must be revalidated on every load, or Safari and Home Screen apps keep
# showing an old version after an update. Built assets carry a content hash in their
# names, so a new build means new URLs and they can be cached for good.
_REVALIDATE = {"Cache-Control": "no-cache"}
_IMMUTABLE = "public, max-age=31536000, immutable"


class _HashedAssets(StaticFiles):
    async def get_response(self, path: str, scope: Scope) -> Response:
        response = await super().get_response(path, scope)
        if response.status_code == 200:
            response.headers["Cache-Control"] = _IMMUTABLE
        return response


def _reject_api(full_path: str) -> None:
    """Unknown /api paths are API 404s, never the SPA's index.html."""
    if full_path == "api" or full_path.startswith("api/"):
        raise ApiError("Not found", status_code=404)


def install_static(app: FastAPI, static_dir: Path | None) -> None:
    if static_dir is None or not (static_dir / "index.html").is_file():

        @app.get("/{full_path:path}", include_in_schema=False)
        def _placeholder(full_path: str) -> HTMLResponse:
            _reject_api(full_path)
            return HTMLResponse(_PLACEHOLDER)

        return

    index = static_dir / "index.html"
    assets_dir = static_dir / "assets"
    if assets_dir.is_dir():
        app.mount(
            "/assets",
            _HashedAssets(directory=assets_dir),
            name="assets",
        )

    @app.get("/{full_path:path}", include_in_schema=False)
    def _spa(full_path: str) -> FileResponse:
        _reject_api(full_path)
        root = static_dir.resolve()
        try:
            resolved = (static_dir / full_path).resolve()
            resolved.relative_to(root)
        except (ValueError, OSError):
            return FileResponse(index, headers=_REVALIDATE)
        if full_path and resolved.is_file():
            return FileResponse(resolved, headers=_REVALIDATE)
        return FileResponse(index, headers=_REVALIDATE)
