
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Clock, BookOpen, Target, Calendar } from 'lucide-react';

const data = [
  { name: 'Mon', hours: 2 },
  { name: 'Tue', hours: 1.5 },
  { name: 'Wed', hours: 3 },
  { name: 'Thu', hours: 2.5 },
  { name: 'Fri', hours: 4 },
  { name: 'Sat', hours: 5 },
  { name: 'Sun', hours: 2 },
];

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome Back, Alex!</h1>
        <p className="text-gray-500">You're on track to complete AWS Certified Cloud Practitioner by next month.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Clock, label: 'Study Time', value: '20.5 hrs', color: 'text-blue-600', bg: 'bg-blue-50' },
          { icon: BookOpen, label: 'Courses Active', value: '2', color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { icon: Target, label: 'Practice Avg', value: '82%', color: 'text-green-600', bg: 'bg-green-50' },
          { icon: Calendar, label: 'Next Exam', value: 'Oct 24', color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-gray-200 flex items-center gap-4">
            <div className={`${stat.bg} ${stat.color} p-3 rounded-lg`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase">{stat.label}</p>
              <p className="text-xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900">Study Activity</h2>
            <select className="text-sm bg-gray-50 border border-gray-200 rounded-md px-2 py-1 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <Tooltip 
                  cursor={{ fill: '#f9fafb' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 5 ? '#4f46e5' : '#818cf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Learning Goals</h2>
          <div className="space-y-6">
            {[
              { label: 'Cloud Practitioner', progress: 75, color: 'bg-indigo-600' },
              { label: 'Kubernetes (CKA)', progress: 30, color: 'bg-blue-500' },
              { label: 'Security+ Exam Prep', progress: 55, color: 'bg-green-500' },
            ].map((goal, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-gray-700">{goal.label}</span>
                  <span className="text-gray-500">{goal.progress}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div 
                    className={`${goal.color} h-2 rounded-full transition-all duration-1000`} 
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-2 text-indigo-600 font-semibold text-sm hover:bg-indigo-50 rounded-lg border border-indigo-100 transition-colors">
            View All Goals
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
