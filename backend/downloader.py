import httpx
import os
import shutil
import subprocess
import logging
from fastapi.responses import StreamingResponse

logger = logging.getLogger(__name__)

class DownloaderService:
    @staticmethod
    async def stream_zip_from_github(url: str, token: str = None):
        """
        Streams a ZIP file from a URL (GitHub archive).
        """
        headers = {}
        if token:
           headers["Authorization"] = f"token {token}"

        async def iterfile():
            async with httpx.AsyncClient(follow_redirects=True) as client:
                async with client.stream("GET", url, headers=headers) as r:
                    r.raise_for_status()
                    async for chunk in r.aiter_bytes():
                        yield chunk

        return StreamingResponse(iterfile(), media_type="application/zip")

    @staticmethod
    def clone_repo(clone_url: str, target_dir: str):
        """
        Clones a repository to a specific local path using system git.
        """
        if not shutil.which("git"):
            raise EnvironmentError("Git is not installed or not in PATH.")

        if not os.path.exists(target_dir):
            os.makedirs(target_dir, exist_ok=True)
            
        # Extract repo name from URL to create subdirectory
        # e.g. https://github.com/owner/repo.git -> repo
        repo_name = clone_url.rstrip("/").split("/")[-1]
        if repo_name.endswith(".git"):
            repo_name = repo_name[:-4]

        # Final destination: target_dir/repo_name
        final_path = os.path.join(target_dir, repo_name)
        
        if os.path.exists(final_path):
             raise FileExistsError(f"Directory '{final_path}' already exists.")

        try:
            # Run git clone
            logger.info(f"Cloning {clone_url} to {final_path}")
            subprocess.check_call(["git", "clone", clone_url, final_path])
            return final_path
        except subprocess.CalledProcessError as e:
            logger.error(f"Git clone failed: {e}")
            raise RuntimeError(f"Git clone failed: {e}")
