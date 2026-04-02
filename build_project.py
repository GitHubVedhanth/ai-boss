import os
import subprocess
import time

def run_command(command, cwd=None):
    print(f"🔄 Running: {command}")
    subprocess.run(
        command,
        shell=True,
        cwd=cwd,
        check=True,
        stdin=subprocess.DEVNULL
    )
# ==========================================
# 1. DEFINE FILE CONTENTS
# ==========================================

BACKEND_REQS = """fastapi
uvicorn
pydantic
google-generativeai
python-dotenv
"""

BACKEND_MAIN = """import json
import uuid
import os
from typing import List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "YOUR_API_KEY_HERE")
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-1.5-flash")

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
    duration: int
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
    predicted_duration: int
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
    prompt = f\"\"\"
    Act as a senior project manager.
    Project Title: {project_req.title}
    Description: {project_req.description}
    Team Size: {project_req.team_size}
    
    Generate a structured project plan in JSON format.
    Requirements:
    - 5 to 8 realistic subtasks
    - Each task must include: task_name, duration (in days), status (Pending), risk_flag (true/false)
    
    Also generate:
    - predicted_duration (total days)
    - risk_level (Low / Medium / High)
    - risk_probability (0-100)
    
    Return ONLY valid JSON with no markdown formatting or backticks. Schema:
    {{
      "predicted_duration": number,
      "risk_level": "Low/Medium/High",
      "risk_probability": number,
      "tasks": [
        {{
          "task_name": "...",
          "duration": number,
          "status": "Pending",
          "risk_flag": true/false
        }}
      ]
    }}
    \"\"\"
    
    try:
        response = model.generate_content(prompt)
        clean_json = response.text.replace('```json', '').replace('```', '').strip()
        ai_data = json.loads(clean_json)
        
        new_project = {
            "id": str(uuid.uuid4()),
            "title": project_req.title,
            "description": project_req.description,
            "team_size": project_req.team_size,
            "predicted_duration": ai_data.get("predicted_duration", 0),
            "risk_level": ai_data.get("risk_level", "Medium"),
            "risk_probability": ai_data.get("risk_probability", 50),
            "tasks": ai_data.get("tasks", [])
        }
        
        db = read_db()
        db.append(new_project)
        write_db(db)
        return new_project
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Generation Failed: {str(e)}")

@app.put("/projects/{project_id}/tasks", response_model=Project)
def update_tasks(project_id: str, task_update: TaskUpdate):
    db = read_db()
    for i, proj in enumerate(db):
        if proj["id"] == project_id:
            db[i]["tasks"] = [task.dict() for task in task_update.tasks]
            write_db(db)
            return db[i]
    raise HTTPException(status_code=404, detail="Project not found")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
"""

TAILWIND_CONFIG = """/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
"""

INDEX_CSS = """@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #fcfcfc;
  color: #0f172a;
}
"""

APP_JSX = """import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { LayoutDashboard, PlusCircle } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import CreateProject from './pages/CreateProject';
import ProjectDetails from './pages/ProjectDetails';

function App() {
  return (
    <Router>
      <div className="flex h-screen bg-gray-50">
        <aside className="w-64 bg-white border-r border-gray-200 p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2 font-bold text-2xl tracking-tight text-slate-900">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">AI</div>
            Boss
          </div>
          <nav className="flex flex-col gap-2">
            <Link to="/" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-md font-medium transition-colors">
              <LayoutDashboard size={18} /> Dashboard
            </Link>
            <Link to="/create" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-md font-medium transition-colors">
              <PlusCircle size={18} /> New Project
            </Link>
          </nav>
        </aside>
        <main className="flex-1 overflow-auto p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create" element={<CreateProject />} />
            <Route path="/project/:id" element={<ProjectDetails />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
export default App;
"""

DASHBOARD_JSX = """import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Briefcase, AlertTriangle, Clock } from 'lucide-react';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:8000/projects')
      .then(res => setProjects(res.data))
      .catch(err => console.error(err));
  }, []);

  const chartData = projects.map(p => ({
    name: p.title.substring(0, 10) + '...',
    duration: p.predicted_duration
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Briefcase size={24} /></div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Projects</p>
            <p className="text-2xl font-bold">{projects.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-lg"><AlertTriangle size={24} /></div>
          <div>
            <p className="text-sm text-gray-500 font-medium">High Risk</p>
            <p className="text-2xl font-bold">{projects.filter(p => p.risk_level === 'High').length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-lg"><Clock size={24} /></div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Avg Duration</p>
            <p className="text-2xl font-bold">
              {projects.length ? Math.round(projects.reduce((acc, p) => acc + p.predicted_duration, 0) / projects.length) : 0} days
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold">Recent Projects</h2>
          {projects.length === 0 ? (
            <div className="p-8 text-center bg-white border border-dashed border-gray-300 rounded-xl text-gray-500">
              No projects yet. Create one to see the AI in action.
            </div>
          ) : (
            <div className="grid gap-4">
              {projects.map(p => (
                <Link to={`/project/${p.id}`} key={p.id} className="block bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:border-blue-400 transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg">{p.title}</h3>
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${p.risk_level === 'High' ? 'bg-red-100 text-red-700' : p.risk_level === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                      {p.risk_level} Risk
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{p.description}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-96">
          <h2 className="text-xl font-semibold mb-6">Duration Overview</h2>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}/>
              <Bar dataKey="duration" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
"""

CREATE_PROJECT_JSX = """import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Sparkles, Loader2 } from 'lucide-react';

export default function CreateProject() {
  const [formData, setFormData] = useState({ title: '', description: '', team_size: 1 });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8000/projects', formData);
      navigate(`/project/${res.data.id}`);
    } catch (error) {
      console.error(error);
      alert('Failed to generate project. Ensure backend is running and API key is valid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 mb-8 text-blue-600">
          <Sparkles size={28} />
          <h1 className="text-2xl font-bold text-slate-900">Generate AI Plan</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Project Title</label>
            <input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Description & Goals</label>
            <textarea required rows="4" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Team Size</label>
            <input required type="number" min="1" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" value={formData.team_size} onChange={e => setFormData({...formData, team_size: parseInt(e.target.value)})} />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:bg-slate-400">
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
            {loading ? 'AI is thinking...' : 'Generate Project Plan'}
          </button>
        </form>
      </div>
    </div>
  );
}
"""

PROJECT_DETAILS_JSX = """import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Download, CheckCircle2, Circle, AlertCircle } from 'lucide-react';

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    const res = await axios.get(`http://localhost:8000/projects/${id}`);
    setProject(res.data);
  };

  const toggleTask = async (index) => {
    const updatedTasks = [...project.tasks];
    updatedTasks[index].status = updatedTasks[index].status === 'Pending' ? 'Completed' : 'Pending';
    setProject({ ...project, tasks: updatedTasks });
    await axios.put(`http://localhost:8000/projects/${id}/tasks`, { tasks: updatedTasks });
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(project.tasks);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Tasks");
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(data, `${project.title}_Plan.xlsx`);
  };

  if (!project) return <div className="p-8 text-center text-gray-500">Loading project data...</div>;

  const completedCount = project.tasks.filter(t => t.status === 'Completed').length;
  const progressPercentage = Math.round((completedCount / project.tasks.length) * 100);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{project.title}</h1>
          <p className="text-gray-600 max-w-2xl">{project.description}</p>
        </div>
        <button onClick={exportToExcel} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors shrink-0">
          <Download size={18} /> Export Excel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm col-span-1 md:col-span-3">
          <div className="flex justify-between items-end mb-2">
            <span className="font-semibold text-gray-700">Project Progress</span>
            <span className="font-bold text-blue-600 text-xl">{progressPercentage}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <div className="bg-blue-600 h-3 rounded-full transition-all duration-500 ease-out" style={{ width: `${progressPercentage}%` }}></div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-center items-center gap-1">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">AI Risk Assessment</span>
          <span className={`text-lg font-bold ${project.risk_level === 'High' ? 'text-red-600' : project.risk_level === 'Medium' ? 'text-yellow-600' : 'text-green-600'}`}>
            {project.risk_level} ({project.risk_probability}%)
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200 bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800">AI Generated Subtasks</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {project.tasks.map((task, idx) => (
            <div key={idx} className="p-4 hover:bg-slate-50 transition-colors flex items-center gap-4">
              <button onClick={() => toggleTask(idx)} className="mt-1 focus:outline-none">
                {task.status === 'Completed' ? <CheckCircle2 className="text-green-500" size={24} /> : <Circle className="text-gray-300 hover:text-blue-400" size={24} />}
              </button>
              <div className="flex-1">
                <p className={`font-medium text-[15px] ${task.status === 'Completed' ? 'text-gray-400 line-through' : 'text-slate-700'}`}>{task.task_name}</p>
                <div className="flex items-center gap-4 mt-1 text-xs text-gray-500 font-medium">
                  <span>Duration: {task.duration} days</span>
                  {task.risk_flag && <span className="flex items-center gap-1 text-red-500 bg-red-50 px-2 py-0.5 rounded-md"><AlertCircle size={12} /> High Risk Task</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
"""

# ==========================================
# 2. BUILD THE BACKEND
# ==========================================
print("🚀 Phase 1: Building Backend...")
os.makedirs("backend", exist_ok=True)

with open("backend/requirements.txt", "w") as f: f.write(BACKEND_REQS)
with open("backend/main.py", "w") as f: f.write(BACKEND_MAIN)
with open("backend/db.json", "w") as f: f.write("[]")

# ==========================================
# 3. SCAFFOLD THE FRONTEND (NPM)
# ==========================================
print("🚀 Phase 2: Scaffolding React/Vite Frontend...")
if not os.path.exists("frontend"):
    run_command("npm create vite@latest frontend -- --template react --yes")

print("📦 Installing frontend dependencies...")
# Install main deps
run_command("npm install axios react-router-dom lucide-react recharts xlsx file-saver", cwd="frontend")

# Install Tailwind v3 ONLY (important)
run_command("npm install -D tailwindcss@3.4.1 postcss autoprefixer", cwd="frontend")

# Initialize Tailwind
run_command("npx tailwindcss init -p", cwd="frontend")

# ==========================================
# 4. INJECT FRONTEND CODE
# ==========================================
print("📝 Injecting custom React components...")
os.makedirs("frontend/src/pages", exist_ok=True)

with open("frontend/tailwind.config.js", "w") as f: f.write(TAILWIND_CONFIG)
with open("frontend/src/index.css", "w") as f: f.write(INDEX_CSS)
with open("frontend/src/App.jsx", "w") as f: f.write(APP_JSX)
with open("frontend/src/pages/Dashboard.jsx", "w") as f: f.write(DASHBOARD_JSX)
with open("frontend/src/pages/CreateProject.jsx", "w") as f: f.write(CREATE_PROJECT_JSX)
with open("frontend/src/pages/ProjectDetails.jsx", "w") as f: f.write(PROJECT_DETAILS_JSX)

print("\n✅ AI Boss Project Successfully Built!")
print("=====================================")
print("To start the application, open TWO terminals:\n")

print("Terminal 1 (Backend):")
print("  cd backend")
print("  pip install -r requirements.txt")
print('  export GEMINI_API_KEY="your_api_key_here"')
print("  uvicorn main:app --reload\n")

print("Terminal 2 (Frontend):")
print("  cd frontend")
print("  npm run dev")