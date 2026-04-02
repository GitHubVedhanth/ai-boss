import { useState, useEffect } from 'react';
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
