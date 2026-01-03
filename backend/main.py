from fastapi import FastAPI, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from database import init_db, get_db
from fastapi.middleware.cors import CORSMiddleware
import models
from pydantic import BaseModel

app = FastAPI(title="GitMine API", description="GitHub Project Harvester & Vault")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For MVP/Local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def on_startup():
    await init_db()

@app.get("/")
async def root():
    return {"message": "GitMine API is running"}

@app.get("/health")
async def health_check():
    return {"status": "ok"}

from collector.service import CollectorService

@app.get("/search/github")
async def search_github(query: str, max_stars: int = 10000, language: str | None = None, db: AsyncSession = Depends(get_db)):
    """
    Live search from GitHub. Transient results.
    """
    service = CollectorService(db)
    # Smart Query Construction
    final_query = query
    if "stars:" not in query:
        final_query = f"{final_query} stars:<={max_stars}"
    
    if language and language != "All":
        if "language:" not in query:
            final_query = f"{final_query} language:{language}"
        
    results = await service.search_github(query=final_query, limit=30)
    return results

class RepoCreate(BaseModel):
    github_id: int
    name: str
    full_name: str
    owner: str
    html_url: str
    description: str | None = None
    stargazers_count: int
    forks_count: int
    language: str | None = None
    created_at: str | None = None
    pushed_at: str | None = None

@app.post("/vault")
async def save_to_vault(repo: RepoCreate, db: AsyncSession = Depends(get_db)):
    """
    Saves a specific repository to the Vault (DB).
    """
    service = CollectorService(db)
    # Convert Pydantic to dict, handle date strings
    repo_data = repo.dict()
    # Ensure dates are parsed if string
    import datetime
    if isinstance(repo_data['created_at'], str):
        repo_data['created_at'] = datetime.datetime.fromisoformat(repo_data['created_at'].replace('Z', '+00:00') if 'Z' in repo_data['created_at'] else repo_data['created_at'])
    if isinstance(repo_data['pushed_at'], str):
        repo_data['pushed_at'] = datetime.datetime.fromisoformat(repo_data['pushed_at'].replace('Z', '+00:00') if 'Z' in repo_data['pushed_at'] else repo_data['pushed_at'])
        
    saved_repo = await service.save_repo(repo_data)
    return {"status": "saved", "id": saved_repo.id}

@app.get("/projects/{project_id}")
async def get_project_details(project_id: int, db: AsyncSession = Depends(get_db)):
    """
    Get full details of a project, including README.
    """
    result = await db.execute(select(Repo).filter_by(id=project_id))
    repo = result.scalars().first()
    if not repo:
        raise HTTPException(status_code=404, detail="Project not found")
    return repo

from fastapi.responses import StreamingResponse
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from exporter import generate_excel
from models import Repo, Tag


class ExportRequest(BaseModel):
    scope: str = "all" # all, vault, current_search
    query: str = "" # needed if scope is current_search
    min_stars: int = 0
    include_tech_stack: bool = True
    
@app.post("/export/excel")
async def export_excel(request: ExportRequest, db: AsyncSession = Depends(get_db)):
    stmt = select(Repo)
    
    # Apply filters
    if request.min_stars > 0:
        stmt = stmt.where(Repo.stargazers_count >= request.min_stars)
        
    if request.scope == "current_search" and request.query:
        # Very basic search implementation for SQLite (LIKE)
        # In production, use FTS or the original source if possible.
        # For MVP, we'll just filter by name/desc/tags logic using basic string matching or re-use collection logic?
        # Re-using collection logic is hard because it fetches from GitHub.
        # Let's simple filter by local DB content for now.
        term = f"%{request.query}%"
        stmt = stmt.where(Repo.name.like(term) | Repo.description.like(term))
        
    result = await db.execute(stmt)
    repos = result.scalars().all()
    
    excel_file = generate_excel(repos)
    
    headers = {
        'Content-Disposition': 'attachment; filename="gitmine_intelligence.xlsx"'
    }
    
    return StreamingResponse(iter([excel_file.getvalue()]), headers=headers, media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')

@app.get("/projects")
async def get_projects(skip: int = 0, limit: int = 50, sort_by: str = "stars", query: str = None, tag: str = None, db: AsyncSession = Depends(get_db)):
    stmt = select(Repo).options(selectinload(Repo.tags)) # Eager load tags
    
    # Apply Search Filter
    if query:
        # Strip GitHub-specific qualifiers for local search match
        # e.g. "stars:>1000 react" -> "react"
        import re
        clean_query = re.sub(r'(stars|language|topic|forks|created|pushed):[^\s]+', '', query).strip()
        
        if clean_query:
            term = f"%{clean_query}%"
            # Filter by Name, Description, OR Tag Name
            stmt = stmt.outerjoin(Repo.tags).where(
                Repo.name.like(term) | 
                Repo.description.like(term) |
                models.Tag.name.like(term)
            ).distinct() # Distinct to avoid duplicates from multiple tag matches
    
    # Apply Tag Filter
    if tag and tag != "All":
        stmt = stmt.join(Repo.tags).where(models.Tag.name == tag)

    # Default: Order by stars desc
    order_clause = Repo.stargazers_count.desc()
    
    if sort_by == "newest":
        order_clause = Repo.id.desc()
    elif sort_by == "updated":
        order_clause = Repo.updated_at.desc()
        
    result = await db.execute(stmt.order_by(order_clause).offset(skip).limit(limit))
    repos = result.scalars().all()
    return repos

@app.get("/tags/top")
async def get_top_tags(limit: int = 15, query: str = None, db: AsyncSession = Depends(get_db)):
    # Group by tag name and count repos, optionally filtered by query
    from sqlalchemy import func
    
    stmt = select(models.Tag.name, models.Tag.category, func.count(models.repo_tags.c.repo_id).label("count"))\
        .join(models.repo_tags)\
        .join(Repo) # Join Repo to filter by repo properties
        
    if query:
        # Same cleaning logic as get_projects
        import re
        clean_query = re.sub(r'(stars|language|topic|forks|created|pushed):[^\s]+', '', query).strip()
        if clean_query:
            term = f"%{clean_query}%"
            stmt = stmt.where(Repo.name.like(term) | Repo.description.like(term))

    stmt = stmt.group_by(models.Tag.name, models.Tag.category)\
        .order_by(func.count(models.repo_tags.c.repo_id).desc())\
        .limit(limit)
        
    result = await db.execute(stmt)
    tags = [{"name": row[0], "category": row[1], "count": row[2]} for row in result.all()]
    return tags

@app.delete("/projects/{project_id}")
async def delete_project(project_id: int, db: AsyncSession = Depends(get_db)):
    """
    Delete a project from the vault.
    """
    from sqlalchemy.future import select
    from models import Repo
    stmt = select(Repo).where(Repo.id == project_id)
    result = await db.execute(stmt)
    repo = result.scalars().first()
    
    if not repo:
        raise HTTPException(status_code=404, detail="Project not found")
        
    await db.delete(repo)
    await db.commit()
    return {"status": "deleted", "id": project_id}

@app.get("/analytics")
async def get_analytics(db: AsyncSession = Depends(get_db)):
    """
    Get summary statistics for the vault.
    """
    from sqlalchemy import func, desc
    from sqlalchemy.future import select
    from models import Repo
    
    # Total Count
    total_count = await db.scalar(select(func.count(Repo.id)))
    
    # Top Languages
    top_languages_res = await db.execute(
        select(Repo.language, func.count(Repo.id).label('count'))
        .where(Repo.language.is_not(None))
        .group_by(Repo.language)
        .order_by(desc('count'))
        .limit(5)
    )
    top_languages = [{"name": row[0], "count": row[1]} for row in top_languages_res.all()]
    
    # Avg Stars
    avg_stars = await db.scalar(select(func.avg(Repo.stargazers_count))) or 0
    
    # Recent (last 7 days) - SQLite specific date handling might be tricky, purely indicative for now
    # Using python to filter if needed or simple count
    
    return {
        "total_repos": total_count,
        "top_languages": top_languages,
        "avg_stars": int(avg_stars),
        "recent_trend": "+ 5 this week (mock)" # Todo: Implement real time-series
    }

from downloader import DownloaderService
from database import settings

@app.get("/projects/{project_id}/download/zip")
async def download_project_zip(project_id: int, db: AsyncSession = Depends(get_db)):
    """
    Streams the project source code as a ZIP file from GitHub.
    """
    result = await db.execute(select(Repo).filter_by(id=project_id))
    repo = result.scalars().first()
    if not repo:
        raise HTTPException(status_code=404, detail="Project not found")
        
    # Construct ZIP URL (e.g., https://github.com/owner/repo/archive/refs/heads/main.zip)
    # GitHub API shortcut: https://api.github.com/repos/{owner}/{repo}/zipball
    zip_url = f"https://api.github.com/repos/{repo.owner}/{repo.name}/zipball"
    
    return await DownloaderService.stream_zip_from_github(zip_url, settings.GITHUB_TOKEN)

class CloneRequest(BaseModel):
    target_path: str

@app.post("/projects/{project_id}/clone")
async def clone_project(project_id: int, request: CloneRequest, db: AsyncSession = Depends(get_db)):
    """
    Clones the project to a local directory on the server.
    """
    result = await db.execute(select(Repo).filter_by(id=project_id))
    repo = result.scalars().first()
    if not repo:
        raise HTTPException(status_code=404, detail="Project not found")
        
    clone_url = repo.html_url # e.g. https://github.com/owner/repo
    
    try:
        final_path = DownloaderService.clone_repo(clone_url, request.target_path)
        return {"status": "cloned", "path": final_path}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
