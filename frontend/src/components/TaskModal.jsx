import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const TaskModal = ({ isOpen, onClose, onTaskCreated, task = null, defaultTeamId = null }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [teamId, setTeamId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');

  const [teams, setTeams] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(false);

  // Initialize form if editing
  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'Pending');
      setTeamId(task.team_id || '');
      setAssignedTo(task.assigned_to || '');
      setDueDate(task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : '');
    } else {
      setTitle('');
      setDescription('');
      setStatus('Pending');
      setTeamId(defaultTeamId || '');
      setAssignedTo('');
      setDueDate('');
    }
  }, [task, defaultTeamId, isOpen]);

  // Fetch teams when modal opens
  useEffect(() => {
    if (isOpen) {
      const fetchTeams = async () => {
        setFetchingData(true);
        try {
          const res = await api.get('/teams');
          setTeams(res.data || []);
          if (!task && !defaultTeamId && res.data.length > 0) {
            setTeamId(res.data[0].id);
          }
        } catch (err) {
          toast.error('Failed to load teams');
        } finally {
          setFetchingData(false);
        }
      };
      fetchTeams();
    }
  }, [isOpen, task, defaultTeamId]);

  // Fetch members of selected team
  useEffect(() => {
    if (teamId) {
      const fetchMembers = async () => {
        try {
          const res = await api.get(`/teams/${teamId}`);
          setMembers(res.data.members || []);
        } catch (err) {
          // If we fail to fetch specific team, clear members
          setMembers([]);
        }
      };
      fetchMembers();
    } else {
      setMembers([]);
    }
  }, [teamId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Task title is required');
      return;
    }
    if (!teamId) {
      toast.error('Please assign this task to a team');
      return;
    }

    setLoading(true);
    const payload = {
      title: title.trim(),
      description: description.trim(),
      status,
      team_id: parseInt(teamId),
      assigned_to: assignedTo ? parseInt(assignedTo) : null,
      due_date: dueDate || null,
    };

    try {
      if (task) {
        await api.put(`/tasks/${task.id}`, payload);
        toast.success('Task updated successfully!');
      } else {
        await api.post('/tasks', payload);
        toast.success('Task created successfully!');
      }
      onTaskCreated();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save task';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div class="fixed inset-0 z-50 flex items-center justify-center p-margin-mobile">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        class="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-all"
      ></div>

      {/* Modal Card */}
      <div class="relative bg-surface-container-lowest w-full max-w-[640px] rounded-xl shadow-2xl overflow-hidden border border-outline-variant animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div class="px-md py-md border-b border-outline-variant flex items-center justify-between">
          <div>
            <h2 class="font-headline-sm text-headline-sm text-on-surface">{task ? 'Edit Task' : 'Create New Task'}</h2>
            <p class="font-body-sm text-body-sm text-on-surface-variant">Define the parameters for your next deliverable.</p>
          </div>
          <button 
            onClick={onClose}
            class="text-on-surface-variant hover:bg-surface-container transition-colors p-xs rounded-lg flex items-center cursor-pointer"
          >
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div class="p-md space-y-md">
            {/* Task Title */}
            <div class="flex flex-col gap-xs">
              <label class="font-label-md text-label-md text-on-surface">Task Title</label>
              <input 
                type="text"
                placeholder="e.g., Design System Audit"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                class="w-full bg-surface-container-low border-b-2 border-transparent focus:border-primary focus:ring-0 rounded-lg px-md py-sm font-body-md text-body-md transition-all outline-none"
              />
            </div>

            {/* Description */}
            <div class="flex flex-col gap-xs">
              <label class="font-label-md text-label-md text-on-surface">Task Description</label>
              <textarea 
                placeholder="Briefly describe the objective and key results..."
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                class="w-full bg-surface-container-low border-b-2 border-transparent focus:border-primary focus:ring-0 rounded-lg px-md py-sm font-body-md text-body-md transition-all resize-none outline-none"
              ></textarea>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-md">
              {/* Team Dropdown */}
              <div class="flex flex-col gap-xs">
                <label class="font-label-md text-label-md text-on-surface">Team</label>
                <div class="relative">
                  <select 
                    value={teamId}
                    onChange={(e) => {
                      setTeamId(e.target.value);
                      setAssignedTo(''); // reset assignee on team change
                    }}
                    required
                    disabled={!!task} // Team cannot be changed once task is created
                    class="w-full appearance-none bg-surface-container-low border-none focus:ring-2 focus:ring-primary/20 rounded-lg px-md py-sm font-body-md text-body-md transition-all pr-10 outline-none disabled:opacity-75"
                  >
                    <option value="">Select a team</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  {!task && (
                    <span class="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
                  )}
                </div>
              </div>

              {/* Assignee Dropdown */}
              <div class="flex flex-col gap-xs">
                <label class="font-label-md text-label-md text-on-surface">Assignee</label>
                <div class="relative">
                  <select 
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    class="w-full appearance-none bg-surface-container-low border-none focus:ring-2 focus:ring-primary/20 rounded-lg px-md py-sm font-body-md text-body-md transition-all pr-10 outline-none"
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.email})</option>
                    ))}
                  </select>
                  <span class="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">person_add</span>
                </div>
              </div>

              {/* Status Dropdown */}
              <div class="flex flex-col gap-xs">
                <label class="font-label-md text-label-md text-on-surface">Status</label>
                <div class="relative">
                  <select 
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    class="w-full appearance-none bg-surface-container-low border-none focus:ring-2 focus:ring-primary/20 rounded-lg px-md py-sm font-body-md text-body-md transition-all pr-10 outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <span class="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">flag</span>
                </div>
              </div>

              {/* Due Date */}
              <div class="flex flex-col gap-xs">
                <label class="font-label-md text-label-md text-on-surface">Due Date</label>
                <input 
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  class="w-full bg-surface-container-low border-none focus:ring-2 focus:ring-primary/20 rounded-lg px-md py-sm font-body-md text-body-md transition-all outline-none"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div class="px-md py-md bg-surface-container-low flex justify-end gap-md">
            <button 
              type="button"
              onClick={onClose}
              class="px-md py-base font-label-md text-label-md text-secondary hover:bg-surface-container-highest transition-all rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={loading}
              class="px-xl py-base font-label-md text-label-md bg-primary text-on-primary rounded-lg shadow-md hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
