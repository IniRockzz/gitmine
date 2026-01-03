import httpx
from database import settings
import logging

logger = logging.getLogger(__name__)

class GitHubClient:
    BASE_URL = "https://api.github.com"

    def __init__(self):
        self.headers = {
            "Accept": "application/vnd.github.v3+json",
            "Authorization": f"token {settings.GITHUB_TOKEN}",
            "User-Agent": "GitMine-Collector"
        }

    async def search_repositories(self, query: str, sort: str = "stars", order: str = "desc", page: int = 1, per_page: int = 30):
        url = f"{self.BASE_URL}/search/repositories"
        params = {
            "q": query,
            "sort": sort,
            "order": order,
            "page": page,
            "per_page": per_page
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=self.headers, params=params)
            
            if response.status_code != 200:
                logger.error(f"GitHub API Error: {response.text}")
                response.raise_for_status()
                
            return response.json()

    # Add more methods as needed (get_readme, get_contents, etc.)
