import { useState, useEffect } from 'react';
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
