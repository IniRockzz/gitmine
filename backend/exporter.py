import pandas as pd
import io
from models import Repo
from datetime import datetime

def generate_excel(repos: list[Repo]):
    # Prepare data for Master Sheet
    data = []
    for repo in repos:
        # Flatten tags if available
        stack = []
        domain = "Unknown"
        purpose = "Unknown"
        
        # Simple heuristic if tags are missing, just use language
        if repo.language:
            stack.append(repo.language)
            
        row = {
            "repo_id": repo.id,
            "repo_name": repo.name,
            "owner": repo.owner,
            "repo_url": repo.html_url,
            "description": repo.description,
            "primary_domain": domain, 
            "tech_stack": ", ".join(stack),
            "language": repo.language,
            "stars": repo.stargazers_count,
            "forks": repo.forks_count,
            "last_updated": repo.pushed_at,
            "created_at": repo.created_at,
        }
        data.append(row)

    df_master = pd.DataFrame(data)

    # Prepare Analytics
    # 1. Tech Stack Counts
    if not df_master.empty and 'language' in df_master.columns:
        df_tech = df_master['language'].value_counts().reset_index()
        df_tech.columns = ['Tech', 'Repo Count']
    else:
        df_tech = pd.DataFrame(columns=['Tech', 'Repo Count'])

    # Output to BytesIO
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df_master.to_excel(writer, sheet_name='Projects_Master', index=False)
        df_tech.to_excel(writer, sheet_name='Tech_Stack_Index', index=False)
        
        # Adjust column widths (basic)
        for sheet in writer.sheets.values():
            for col in sheet.columns:
                max_length = 0
                column = col[0].column_letter # Get the column name
                for cell in col:
                    try:
                        if len(str(cell.value)) > max_length:
                            max_length = len(str(cell.value))
                    except:
                        pass
                adjusted_width = (max_length + 2)
                sheet.column_dimensions[column].width = min(adjusted_width, 50) # Cap at 50

    output.seek(0)
    return output
