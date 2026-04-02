    import json
    import uuid
    import os
    from typing import List
    from fastapi import FastAPI, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel
    from dotenv import load_dotenv
    from google import genai

    load_dotenv()

    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    if not GEMINI_API_KEY:
        raise Exception("❌ GEMINI_API_KEY not found. Please add it to your .env file.")

    client = genai.Client(api_key=GEMINI_API_KEY)

    app = FastAPI(title="AI Boss API")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"], 
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    DB_FILE = "db.json"

    class Task(BaseModel):
        task_name: str
        duration: float 
        status: str
        risk_flag: bool

    class ProjectCreate(BaseModel):
        title: str
        description: str
        team_size: int

    class Project(BaseModel):
        id: str
        title: str
        description: str
        team_size: int
        predicted_duration: float 
        risk_level: str
        risk_probability: int
        tasks: List[Task]

    class TaskUpdate(BaseModel):
        tasks: List[Task]

    def read_db() -> List[dict]:
        if not os.path.exists(DB_FILE):
            with open(DB_FILE, "w") as f:
                json.dump([], f)
            return []
        with open(DB_FILE, "r") as f:
            try:
                return json.load(f)
            except json.JSONDecodeError:
                return []

    def write_db(data: List[dict]):
        with open(DB_FILE, "w") as f:
            json.dump(data, f, indent=4)

    @app.get("/projects", response_model=List[Project])
    def get_projects():
        return read_db()

    @app.get("/projects/{project_id}", response_model=Project)
    def get_project(project_id: str):
        db = read_db()
        for proj in db:
            if proj["id"] == project_id:
                return proj
        raise HTTPException(status_code=404, detail="Project not found")

    @app.post("/projects", response_model=Project)
    def create_project(project_req: ProjectCreate):
        prompt = f"""
        Act as a senior project manager.

        Project Title: {project_req.title}
        Description: {project_req.description}
        Team Size: {project_req.team_size}

        Generate a project plan.

        STRICT:
        - Return ONLY JSON
        - No markdown
        - No explanation

        FORMAT:
        {{
        "predicted_duration": 10.5,
        "risk_level": "Medium",
        "risk_probability": 50,
        "tasks": [
            {{
            "task_name": "Task 1",
            "duration": 2.5,
            "status": "Pending",
            "risk_flag": false
            }}
        ]
        }}
        """

        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
            )

            raw = response.text.strip()
            raw = raw.replace("```json", "").replace("```", "").strip()
            data = json.loads(raw)

            project = {
                "id": str(uuid.uuid4()),
                "title": project_req.title,
                "description": project_req.description,
                "team_size": project_req.team_size,
                "predicted_duration": float(data.get("predicted_duration", 7.0)), 
                "risk_level": data.get("risk_level", "Medium"),
                "risk_probability": int(data.get("risk_probability", 50)),
                "tasks": data.get("tasks", [])
            }

            db = read_db()
            db.append(project)
            write_db(db)

            return project

        except json.JSONDecodeError:
            raise HTTPException(status_code=500, detail="AI returned malformed JSON.")
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    @app.put("/projects/{project_id}/tasks", response_model=Project)
    def update_tasks(project_id: str, task_update: TaskUpdate):
        db = read_db()

        for i, proj in enumerate(db):
            if proj["id"] == project_id:
                db[i]["tasks"] = [task.model_dump() for task in task_update.tasks]
                write_db(db)
                return db[i]

        raise HTTPException(status_code=404, detail="Project not found")

    if __name__ == "__main__":
        import uvicorn
        uvicorn.run(app, host="0.0.0.0", port=8000)