import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalTeams: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      // Fetch teams and tasks to aggregate stats dynamically
      const [teamsRes, tasksRes] = await Promise.all([
        api.get('/teams'),
        api.get('/tasks')
      ]);

      const teams = teamsRes.data || [];
      const tasks = tasksRes.data || [];

      const completed = tasks.filter(t => t.status === 'Completed').length;
      const pending = tasks.filter(t => t.status === 'Pending' || t.status === 'In Progress').length;
      const completionRate = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

      setStats({
        totalTeams: teams.length,
        totalTasks: tasks.length,
        completedTasks: completed,
        pendingTasks: pending,
        completionRate
      });

      // Show top 5 recent tasks
      const sortedTasks = [...tasks].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setRecentTasks(sortedTasks.slice(0, 5));

      // Mock dynamic timelines or load from recent changes
      setActivities([
        { id: 1, user: 'Alex Mercer', action: 'Created new project plan', time: '2 minutes ago', icon: 'edit', color: 'bg-primary' },
        { id: 2, user: 'Lana Kane', action: 'Commented on API Auth Fix', time: '45 minutes ago', icon: 'comment', color: 'bg-tertiary' },
        { id: 3, user: 'System', action: 'Task list synchronized with database', time: '2 hours ago', icon: 'sync', color: 'bg-primary-container text-primary' },
        { id: 4, user: user?.name || 'You', action: 'Logged into the platform', time: 'Just now', icon: 'login', color: 'bg-green-500 text-white' }
      ]);

    } catch (err) {
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Listen to global task created events to refresh dashboard
    const handleTaskRefresh = () => {
      fetchDashboardData();
    };
    window.addEventListener('task-created', handleTaskRefresh);
    return () => {
      window.removeEventListener('task-created', handleTaskRefresh);
    };
  }, [user]);

  // Highlight tasks due today or overdue
  const getDueDateLabel = (dueDateStr) => {
    if (!dueDateStr) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dueDateStr);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: 'Overdue', style: 'bg-error-container text-error font-bold' };
    } else if (diffDays === 0) {
      return { text: 'Due Today', style: 'bg-orange-100 text-orange-700 font-bold' };
    }
    return { text: new Date(dueDateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), style: 'text-on-surface-variant bg-surface-container' };
  };

  if (loading) {
    return (
      <div class="flex items-center justify-center min-h-[70vh]">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div class="space-y-lg animate-in fade-in duration-300">
      {/* Welcome Title Banner */}
      <div class="mb-lg">
        <h2 class="font-headline-lg text-headline-lg text-on-surface mb-base">Overview</h2>
        <p class="font-body-md text-body-md text-on-surface-variant">
          Welcome back, {user?.name || 'User'}. Here is what's happening across your teams today.
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter mb-xl">
        {/* Total Teams */}
        <div class="bg-surface-container-lowest p-md rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-all duration-200">
          <div class="flex justify-between items-start mb-base">
            <span class="material-symbols-outlined text-primary p-2 bg-primary-fixed rounded-lg" style={{ fontVariationSettings: "'FILL' 1" }}>groups</span>
            <span class="text-on-tertiary-fixed-variant font-label-sm text-label-sm bg-tertiary-fixed px-2 py-0.5 rounded-full">Active</span>
          </div>
          <h3 class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-xs">Total Teams</h3>
          <p class="font-display text-display text-on-surface">{stats.totalTeams}</p>
        </div>

        {/* Total Tasks */}
        <div class="bg-surface-container-lowest p-md rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-all duration-200">
          <div class="flex justify-between items-start mb-base">
            <span class="material-symbols-outlined text-primary p-2 bg-primary-fixed rounded-lg" style={{ fontVariationSettings: "'FILL' 1" }}>assignment</span>
            <span class="text-on-secondary-fixed-variant font-label-sm text-label-sm bg-secondary-fixed px-2 py-0.5 rounded-full">Assigned</span>
          </div>
          <h3 class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-xs">Total Tasks</h3>
          <p class="font-display text-display text-on-surface">{stats.totalTasks}</p>
        </div>

        {/* Completed Tasks */}
        <div class="bg-surface-container-lowest p-md rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-all duration-200">
          <div class="flex justify-between items-start mb-base">
            <span class="material-symbols-outlined text-primary p-2 bg-primary-fixed rounded-lg" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            <span class="text-green-800 font-label-sm text-label-sm bg-green-100 px-2 py-0.5 rounded-full">{stats.completionRate}% Rate</span>
          </div>
          <h3 class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-xs">Completed</h3>
          <p class="font-display text-display text-on-surface">{stats.completedTasks}</p>
        </div>

        {/* Pending Tasks */}
        <div class="bg-surface-container-lowest p-md rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-all duration-200">
          <div class="flex justify-between items-start mb-base">
            <span class="material-symbols-outlined text-error p-2 bg-error-container rounded-lg" style={{ fontVariationSettings: "'FILL' 1" }}>pending_actions</span>
            <span class="text-on-error-container font-label-sm text-label-sm bg-error-container px-2 py-0.5 rounded-full">Remaining</span>
          </div>
          <h3 class="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-xs">Pending</h3>
          <p class="font-display text-display text-on-surface text-error">{stats.pendingTasks}</p>
        </div>
      </div>

      {/* Asymmetric Bento Grid Section */}
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-start">
        {/* Recent Tasks List */}
        <div class="lg:col-span-2 bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden shadow-sm">
          <div class="p-md flex justify-between items-center border-b border-outline-variant">
            <h3 class="font-headline-sm text-headline-sm text-on-surface">Recent Tasks</h3>
            <Link to="/tasks" class="text-primary font-label-md text-label-md hover:underline transition-all">View all</Link>
          </div>
          
          <div class="overflow-x-auto">
            {recentTasks.length === 0 ? (
              <div class="p-lg text-center text-on-surface-variant">
                <span class="material-symbols-outlined text-[48px] block mb-sm">task_alt</span>
                No tasks created yet. Create a task in the sidebar!
              </div>
            ) : (
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-surface-container-low">
                    <th class="px-md py-base font-label-md text-label-md text-on-surface-variant">Task Name</th>
                    <th class="px-md py-base font-label-md text-label-md text-on-surface-variant">Team</th>
                    <th class="px-md py-base font-label-md text-label-md text-on-surface-variant">Status</th>
                    <th class="px-md py-base font-label-md text-label-md text-on-surface-variant">Due Date</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-outline-variant">
                  {recentTasks.map((task) => {
                    const dueLabel = getDueDateLabel(task.due_date);
                    return (
                      <tr 
                        key={task.id} 
                        onClick={() => navigate('/tasks')}
                        class="hover:bg-surface-container transition-colors cursor-pointer group"
                      >
                        <td class="px-md py-md font-body-md text-body-md text-on-surface group-hover:text-primary font-medium transition-colors">
                          {task.title}
                        </td>
                        <td class="px-md py-md font-body-md text-body-md text-on-surface-variant">
                          {task.team_name || 'Team'}
                        </td>
                        <td class="px-md py-md">
                          <span class={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            task.status === 'Completed' 
                              ? 'bg-green-100 text-green-700' 
                              : task.status === 'In Progress' 
                                ? 'bg-blue-100 text-blue-700' 
                                : 'bg-secondary-container text-on-secondary-container'
                          }`}>
                            {task.status}
                          </span>
                        </td>
                        <td class="px-md py-md font-body-sm text-body-sm text-on-surface-variant">
                          {dueLabel ? (
                            <span class={`px-2 py-1 rounded-md text-xs ${dueLabel.style}`}>
                              {dueLabel.text}
                            </span>
                          ) : (
                            'No deadline'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Team Activity Timeline */}
        <div class="bg-surface-container-lowest rounded-xl border border-outline-variant p-md shadow-sm">
          <h3 class="font-headline-sm text-headline-sm text-on-surface mb-lg">Team Activity</h3>
          <div class="relative space-y-gutter before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-0 before:w-0.5 before:bg-outline-variant">
            {activities.map((act) => (
              <div key={act.id} class="relative pl-gutter flex flex-col gap-xs">
                <div class={`absolute left-0 top-1.5 w-6 h-6 rounded-full flex items-center justify-center ring-4 ring-surface-container-lowest ${act.color}`}>
                  <span class="material-symbols-outlined text-[14px]">{act.icon}</span>
                </div>
                <div class="flex flex-col">
                  <span class="font-label-md text-label-md text-on-surface">{act.user}</span>
                  <span class="font-body-sm text-body-sm text-on-surface-variant">{act.action}</span>
                  <span class="font-label-sm text-label-sm text-outline mt-xs">{act.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
