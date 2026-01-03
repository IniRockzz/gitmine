from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from collector.github_client import GitHubClient
from collector.classifier import RepoClassifier
from models import Repo, Tag
import datetime
import logging

logger = logging.getLogger(__name__)

class CollectorService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.client = GitHubClient()

    async def search_github(self, query: str = "stars:>1000", limit: int = 30):
        """
        Fetches repositories from GitHub without saving to DB.
        Returns list of dicts mapped to Repo model structure.
        """
        data = await self.client.search_repositories(query=query, per_page=limit)
        items = data.get("items", [])
        
        results = []
        for item in items:
            repo_data = {
                "id": item['id'], # Transient ID for frontend selection
                "github_id": item['id'],
                "name": item['name'],
                "full_name": item['full_name'],
                "owner": item['owner']['login'],
                "html_url": item['html_url'],
                "description": item['description'],
                "stargazers_count": item['stargazers_count'],
                "forks_count": item['forks_count'],
                "language": item['language'],
                "created_at": datetime.datetime.strptime(item['created_at'], "%Y-%m-%dT%H:%M:%SZ"),
                "pushed_at": datetime.datetime.strptime(item['pushed_at'], "%Y-%m-%dT%H:%M:%SZ"),
                "updated_at": datetime.datetime.utcnow()
            }
            results.append(repo_data)
        return results

    async def save_repo(self, repo_data: dict):
        """
        Saves a single repo to the database.
        """
        # Check if exists
        stmt = select(Repo).options(selectinload(Repo.tags)).filter_by(github_id=repo_data['github_id'])
        result = await self.db.execute(stmt)
        existing_repo = result.scalars().first()
        
        repo = existing_repo
        is_new = False
        current_tags = set()
        
        if repo:
            # Update fields
            for key, value in repo_data.items():
                setattr(repo, key, value)
        else:
            is_new = True
            # Create new
            # Remove 'id' if present to allow Auto-Increment PK
            repo_data.pop('id', None)
            repo = Repo(**repo_data)
            self.db.add(repo)
        
        # COMMIT REPO FIRST to ensure we have an ID and it's attached
        await self.db.commit()
        await self.db.refresh(repo)

        # --- FETCH README ---
        try:
            # Note: get_repo call might fail if github_client isn't robust, but wrapped in try/except
            readme = self.client.get_repo(repo.full_name).get_readme()
            repo.readme_content = readme.decoded_content.decode("utf-8")
            # Update readme in DB
            stmt_update = select(Repo).filter_by(id=repo.id)
            repo_to_update = (await self.db.execute(stmt_update)).scalars().first()
            if repo_to_update:
                repo_to_update.readme_content = repo.readme_content
                await self.db.commit()
        except Exception as e:
            logger.warning(f"Failed to fetch README for {repo.full_name}: {e}")
            # repo.readme_content = "README not available." # Optional: don't overwrite if present

        # --- CLASSIFICATION & TAGGING (DIRECT SQL) ---
        from sqlalchemy import insert
        from models import repo_tags
        
        classified_tags = RepoClassifier.classify(repo_data)
        
        # 1. Get existing tag IDs for this repo
        # SELECT tag_id FROM repo_tags WHERE repo_id = :repo_id
        stmt_existing = select(repo_tags.c.tag_id).where(repo_tags.c.repo_id == repo.id)
        result_existing = await self.db.execute(stmt_existing)
        existing_tag_ids = set(result_existing.scalars().all())
        
        for tag_info in classified_tags:
            # Check/Create Tag
            tag_stmt = select(Tag).filter_by(name=tag_info["name"])
            tag_res = await self.db.execute(tag_stmt)
            tag_obj = tag_res.scalars().first()
            
            if not tag_obj:
                tag_obj = Tag(name=tag_info["name"], category=tag_info["category"])
                self.db.add(tag_obj)
                await self.db.commit() # Commit to get tag ID
                await self.db.refresh(tag_obj)
            
            # 2. Insert into association table if not exists
            if tag_obj.id not in existing_tag_ids:
                try:
                    stmt_insert = insert(repo_tags).values(repo_id=repo.id, tag_id=tag_obj.id)
                    await self.db.execute(stmt_insert)
                    await self.db.commit()
                    existing_tag_ids.add(tag_obj.id)
                except Exception as e:
                    logger.error(f"Failed to link tag {tag_obj.name}: {e}")
                    await self.db.rollback()
        
        # No final commit needed as we committed incrementally
        return repo
