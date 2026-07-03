from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import zipfile
import io
import httpx
import re
from fastapi.concurrency import run_in_threadpool
from parser import parse_file
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from core.tree_builder import build_tree
from models.schemas import RepoRequest

@app.post("/api/upload")
async def upload_zip(zipfile: UploadFile = File(...)):
    try:
        file_bytes = await zipfile.read()
        zip_obj = zipfile.ZipFile(io.BytesIO(file_bytes))
        
        tree, edges = await run_in_threadpool(build_tree, zip_obj)
        
        return {
            "tree": tree,
            "edges": edges
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tree")
async def fetch_tree(data: RepoRequest):
    url = data.url
    if not url:
        raise HTTPException(status_code=400, detail="URL is required")
        
    match = re.match(r"^https://github\.com/([^/]+)/([^/?#]+)", url)
    if not match:
        raise HTTPException(status_code=400, detail="Invalid GitHub URL")
        
    owner = match.group(1)
    repo = match.group(2)
    
    zip_url = f"https://github.com/{owner}/{repo}/archive/refs/heads/main.zip"
    
    async with httpx.AsyncClient(follow_redirects=True) as client:
        try:
            response = await client.get(zip_url)
            response.raise_for_status()
            file_bytes = response.content
        except httpx.HTTPError:
            try:
                zip_url = f"https://github.com/{owner}/{repo}/archive/refs/heads/master.zip"
                response = await client.get(zip_url)
                response.raise_for_status()
                file_bytes = response.content
            except httpx.HTTPError as e:
                raise HTTPException(status_code=500, detail=f"Failed to download repository: {str(e)}")
            
    try:
        zip_obj = zipfile.ZipFile(io.BytesIO(file_bytes))
        tree, edges = await run_in_threadpool(build_tree, zip_obj)
        
        return {
            "tree": tree,
            "edges": edges
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == '__main__':
    uvicorn.run("app:app", host="127.0.0.1", port=3001, reload=True)
