from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Table, Text
from sqlalchemy.orm import relationship
from database import Base
import datetime

# Association table for Many-to-Many
repo_tags = Table(
    "repo_tags",
    Base.metadata,
    Column("repo_id", Integer, ForeignKey("repos.id"), primary_key=True),
    Column("tag_id", Integer, ForeignKey("tags.id"), primary_key=True),
)

class Repo(Base):
    __tablename__ = "repos"

    id = Column(Integer, primary_key=True, index=True)
    github_id = Column(Integer, unique=True, index=True)
    name = Column(String, index=True)
    full_name = Column(String, unique=True, index=True)
    owner = Column(String, index=True)
    html_url = Column(String)
    description = Column(Text, nullable=True)
    
    stargazers_count = Column(Integer, default=0)
    forks_count = Column(Integer, default=0)
    language = Column(String, index=True, nullable=True)
    
    created_at = Column(DateTime, nullable=True)
    pushed_at = Column(DateTime, nullable=True)
    
    readme_content = Column(Text, nullable=True)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Intelligence fields
    
    tags = relationship("Tag", secondary=repo_tags, back_populates="repos", lazy="selectin")

class Tag(Base):
    __tablename__ = "tags"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    category = Column(String, index=True) # Domain, Stack, Purpose

    repos = relationship("Repo", secondary=repo_tags, back_populates="tags")
