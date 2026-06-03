import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import toast from 'react-hot-toast';
import TaskModal from '../components/TaskModal';
import { useAuth } from '../contexts/AuthContext';

const TasksPage = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [tasks, setTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState(initialSearch);
  const [teamFilter, setTeamFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState(''); // 'me' or 'all'

  // Task modal state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Fetch teams for dropdown filter
  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await api.get('/teams');
        setTeams(res.data || []);
      } catch (err) {
        console.error('Failed to load teams');
      }
    };
    fetchTeams();
  }, []);

  const fetchTasks = async () => {
    try {
      // Build query string
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (teamFilter) params.append('team', teamFilter);
      if (statusFilter) params.append('status', statusFilter);
      if (assigneeFilter === 'me') params.append('assignee', user.id);

      const res = await api.get(`/tasks?${params.toString()}`);
      setTasks(res.data || []);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when filters change
  useEffect(() => {
    fetchTasks();
  }, [search, teamFilter, statusFilter, assigneeFilter]);

  // Sync search input if search query parameter changes from navigation
  useEffect(() => {
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  const handleDeleteTask = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted successfully');
      fetchTasks();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete task';
      toast.error(msg);
    }
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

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
      return { text: 'Overdue', style: 'bg-error-container text-error font-semibold' };
    } else if (diffDays === 0) {
      return { text: 'Due Today', style: 'bg-orange-100 text-orange-700 font-semibold' };
    }
    return { text: new Date(dueDateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), style: 'text-on-surface-variant bg-surface-container' };
  };

  return (
    <div class="space-y-lg animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div class="flex justify-between items-center">
        <div>
          <h2 class="font-headline-lg text-headline-lg text-on-surface">Task Board</h2>
          <p class="font-body-md text-body-md text-on-surface-variant">
            Manage your team's workload and project deadlines.
          </p>
        </div>
        <button 
          onClick={() => {
            setSelectedTask(null);
            setIsTaskModalOpen(true);
          }}
          class="bg-primary text-on-primary px-md py-base rounded-lg font-label-md text-label-md flex items-center gap-xs hover:brightness-110 shadow-sm cursor-pointer whitespace-nowrap"
        >
          <span class="material-symbols-outlined text-[20px]">add</span>
          <span>Create Task</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div class="bg-surface-container-lowest p-md rounded-xl border border-outline-variant shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-md">
        
        {/* Search */}
        <div class="flex-1 max-w-md relative">
          <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
          <input 
            type="text"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSearchParams({ search: e.target.value });
            }}
            class="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-lg pr-md py-xs text-body-md outline-none focus:border-primary"
          />
        </div>

        {/* Filters */}
        <div class="flex flex-wrap items-center gap-sm">
          {/* Team Filter */}
          <select 
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            class="bg-surface-container-low border border-outline-variant rounded-lg px-md py-xs text-body-md cursor-pointer outline-none"
          >
            <option value="">All Teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            class="bg-surface-container-low border border-outline-variant rounded-lg px-md py-xs text-body-md cursor-pointer outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Assignment Filter */}
          <select 
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            class="bg-surface-container-low border border-outline-variant rounded-lg px-md py-xs text-body-md cursor-pointer outline-none"
          >
            <option value="">All Tasks</option>
            <option value="me">Assigned to Me</option>
          </select>
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div class="flex items-center justify-center min-h-[40vh]">
          <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div class="bg-surface-container-lowest p-xl border border-outline-variant rounded-xl text-center text-on-surface-variant shadow-sm">
          <span class="material-symbols-outlined text-[64px] mb-sm block">assignment_late</span>
          <p class="font-body-md text-body-md mb-md">No tasks match your search filters.</p>
        </div>
      ) : (
        /* Task Board Cards */
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {tasks.map((task) => {
            const dueLabel = getDueDateLabel(task.due_date);
            return (
              <div 
                key={task.id}
                onClick={() => handleEditTask(task)}
                class="bg-surface-container-lowest border border-outline-variant p-md rounded-xl shadow-sm hover:border-primary cursor-pointer transition-all flex flex-col justify-between"
              >
                <div>
                  <div class="flex justify-between items-start mb-sm">
                    <span class={`px-xs py-[2px] rounded text-label-sm font-label-sm uppercase tracking-wider ${
                      task.status === 'Completed' 
                        ? 'bg-green-100 text-green-700' 
                        : task.status === 'In Progress' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'bg-secondary-container text-on-secondary-container'
                    }`}>
                      {task.status}
                    </span>
                    <div class="flex items-center gap-xs">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTask(task.id, e);
                        }}
                        class="material-symbols-outlined text-on-surface-variant hover:text-error transition-colors p-xs rounded-full cursor-pointer"
                        title="Delete Task"
                      >
                        delete
                      </button>
                    </div>
                  </div>

                  <h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold mb-xs">{task.title}</h3>
                  <p class="font-body-sm text-body-sm text-on-surface-variant line-clamp-3 mb-md">
                    {task.description || 'No description provided.'}
                  </p>
                </div>

                <div class="flex items-center justify-between border-t border-outline-variant pt-sm mt-md">
                  <div class="flex items-center gap-xs">
                    <span class="material-symbols-outlined text-on-surface-variant text-[16px]">groups</span>
                    <span class="text-xs text-on-surface-variant truncate max-w-[120px]" title={task.team_name}>
                      {task.team_name || 'Team'}
                    </span>
                  </div>
                  
                  <div class="flex items-center gap-sm">
                    <div class="flex items-center gap-xs">
                      <span class="material-symbols-outlined text-on-surface-variant text-[16px]">person</span>
                      <span class="text-xs text-on-surface-variant truncate max-w-[100px]" title={task.assigned_to_name}>
                        {task.assigned_to_name || 'Unassigned'}
                      </span>
                    </div>
                    
                    {dueLabel && (
                      <span class={`px-2 py-[2px] rounded text-[11px] flex items-center gap-xs ${dueLabel.style}`}>
                        <span class="material-symbols-outlined text-[12px]">calendar_today</span>
                        {dueLabel.text}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Task Creation & Edit Modal */}
      {isTaskModalOpen && (
        <TaskModal 
          isOpen={isTaskModalOpen}
          onClose={() => {
            setIsTaskModalOpen(false);
            setSelectedTask(null);
          }}
          onTaskCreated={fetchTasks}
          task={selectedTask}
        />
      )}
    </div>
  );
};

export default TasksPage;
