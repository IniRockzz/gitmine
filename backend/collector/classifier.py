class RepoClassifier:
    
    DOMAINS = {
        "Cybersecurity": ["exploit", "pentest", "malware", "security", "hacker", "vulnerability", "attack", "defense", "ctf", "wireshark", "nmap"],
        "Web Dev": ["web", "frontend", "backend", "fullstack", "css", "html", "react", "vue", "angular", "node", "django", "flask", "fastapi"],
        "Data Science": ["data", "machine learning", "ai", "deep learning", "pandas", "numpy", "scikit", "pytorch", "tensorflow", "gpt", "llm"],
        "Mobile": ["ios", "android", "flutter", "react native", "swift", "kotlin"],
        "DevOps": ["docker", "kubernetes", "aws", "cloud", "terraform", "ci/cd", "pipeline", "monitor"],
    }

    PURPOSES = {
        "Learning": ["tutorial", "course", "guide", "learn", "roadmap", "awesome", "collection", "interview"],
        "Tool": ["tool", "cli", "utility", "scraper", "bot", "automator"],
        "Library": ["library", "sdk", "api", "wrapper", "client"],
        "Starter": ["starter", "template", "boilerplate", "skeleton"],
    }

    FRAMEWORKS = {
        "React": ["react"],
        "Next.js": ["next.js", "nextjs"],
        "Vue": ["vue", "nuxt"],
        "FastAPI": ["fastapi"],
        "Django": ["django"],
        "Flask": ["flask"],
        "Express": ["express"],
        "Spring": ["spring"],
        "Laravel": ["laravel"],
        "Tailwind": ["tailwind"],
    }

    @staticmethod
    def classify(repo_data: dict) -> list[dict]:
        """
        Returns a list of tags: [{"name": "React", "category": "Stack"}, ...]
        """
        text = (str(repo_data.get("name", "")) + " " + str(repo_data.get("description", ""))).lower()
        tags = []

        # 1. Domain Classification
        for domain, keywords in RepoClassifier.DOMAINS.items():
            if any(k in text for k in keywords):
                tags.append({"name": domain, "category": "Domain"})

        # 2. Purpose Classification (Default to 'Project' if none)
        purpose_found = False
        for purpose, keywords in RepoClassifier.PURPOSES.items():
            if any(k in text for k in keywords):
                tags.append({"name": purpose, "category": "Purpose"})
                purpose_found = True
        
        if not purpose_found:
             tags.append({"name": "Project", "category": "Purpose"})

        # 3. Stack/Framework from text (Primary language is already handled separately if needed, but adding framework tags is good)
        for fw, keywords in RepoClassifier.FRAMEWORKS.items():
             if any(k in text for k in keywords):
                tags.append({"name": fw, "category": "Stack"})
        
        # 4. Primary Language as a Stack tag if exists
        lang = repo_data.get("language")
        if lang:
             tags.append({"name": lang, "category": "Stack"})

        return tags
