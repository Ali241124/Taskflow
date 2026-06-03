import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import TaskModal from '../components/TaskModal';

const TeamDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Member invite inputs
  const [emailInput, setEmailInput] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  // Task Modal states
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchTeamDetails = async () => {
    try {
      const [teamRes, tasksRes] = await Promise.all([
        api.get(`/teams/${id}`),
        api.get(`/tasks?team=${id}`)
      ]);
      setTeam(teamRes.data);
      setTasks(tasksRes.data || []);
    } catch (err) {
      toast.error('Failed to load team details');
      navigate('/teams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamDetails();

    // Refresh if global task created triggers
    const handleTaskRefresh = () => {
      fetchTeamDetails();
    };
    window.addEventListener('task-created', handleTaskRefresh);
    return () => {
      window.removeEventListener('task-created', handleTaskRefresh);
    };
  }, [id]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!emailInput.trim()) return;

    setAddingMember(true);
    try {
      const res = await api.post(`/teams/${id}/members`, { email: emailInput.trim() });
      toast.success(res.data.message || 'Member added successfully!');
      setEmailInput('');
      fetchTeamDetails();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add member';
      toast.error(msg);
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (memberId === team.created_by) {
      toast.error('Cannot remove the team creator');
      return;
    }

    if (!window.confirm('Are you sure you want to remove this member from the team?')) {
      return;
    }

    try {
      await api.delete(`/teams/${id}/members/${memberId}`);
      toast.success('Member removed successfully');
      fetchTeamDetails();
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  // Stub Email Invitation
  const handleSendInviteStub = () => {
    if (!emailInput.trim()) {
      toast.error('Please enter an email address first');
      return;
    }
    console.log(`[TaskFlow Invite Stub] Invitation link sent to ${emailInput.trim()}`);
    toast.success(`Invite sent (stub check logged in console) to ${emailInput.trim()}`);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success('Task deleted successfully');
      fetchTeamDetails();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  if (loading) {
    return (
      <div class="flex items-center justify-center min-h-[70vh]">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  const isOwner = team.created_by === user.id;

  return (
    <div class="space-y-lg animate-in fade-in duration-300">
      
      {/* Detail Header Banner */}
      <div class="bg-surface-container-lowest p-md md:p-lg border border-outline-variant rounded-xl shadow-sm flex flex-col md:flex-row justify-between gap-md items-start md:items-center">
        <div>
          <button 
            onClick={() => navigate('/teams')} 
            class="flex items-center gap-xs text-primary font-label-md text-label-md mb-xs hover:underline cursor-pointer"
          >
            <span class="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to Teams
          </button>
          <h2 class="font-headline-md text-headline-md text-on-surface">{team.name}</h2>
          <p class="font-body-md text-body-md text-on-surface-variant mt-xs">
            {team.description || 'No description provided.'}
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
          <span>Add Task</span>
        </button>
      </div>

      {/* Main Grid: Members List & Team Tasks */}
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-start">
        
        {/* Left Column: Members Section */}
        <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm space-y-md">
          <div>
            <h3 class="font-headline-sm text-headline-sm text-on-surface">Team Members</h3>
            <p class="text-xs text-on-surface-variant">Who has access to tasks in this team.</p>
          </div>

          {/* Add member box (for owner) */}
          {isOwner && (
            <form onSubmit={handleAddMember} class="space-y-sm">
              <div class="flex flex-col gap-xs">
                <label class="font-label-md text-label-md text-on-surface">Add User by Email</label>
                <div class="flex gap-xs">
                  <input 
                    type="email"
                    placeholder="colleague@company.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    class="flex-1 bg-surface-container-low border-b-2 border-transparent focus:border-primary focus:ring-0 rounded-lg px-md py-xs font-body-md text-body-md transition-all outline-none"
                  />
                  <button 
                    type="submit"
                    disabled={addingMember}
                    class="bg-primary text-on-primary px-sm py-xs rounded-lg font-label-md text-label-md hover:brightness-110 disabled:opacity-50 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
              
              {/* Stub Invite button */}
              <button 
                type="button"
                onClick={handleSendInviteStub}
                class="w-full text-center text-xs text-primary bg-secondary-container hover:bg-surface-container-highest py-xs rounded-lg font-semibold transition-all border border-outline-variant cursor-pointer"
              >
                Send Invite Link (Stub)
              </button>
            </form>
          )}

          {/* Members List */}
          <div class="divide-y divide-outline-variant">
            {team.members?.map((m) => {
              const isCreator = m.id === team.created_by;
              return (
                <div key={m.id} class="py-sm flex items-center justify-between">
                  <div class="flex items-center gap-sm">
                    <div class="w-8 h-8 rounded-full bg-primary-container text-primary font-bold flex items-center justify-center text-label-sm">
                      {m.name ? m.name[0].toUpperCase() : 'U'}
                    </div>
                    <div class="min-w-0">
                      <p class="font-label-md text-label-md text-on-surface truncate">{m.name}</p>
                      <p class="text-[11px] text-on-surface-variant truncate">{m.email}</p>
                    </div>
                  </div>
                  
                  {isCreator ? (
                    <span class="text-[10px] bg-tertiary-fixed text-on-tertiary-fixed font-semibold px-2 py-0.5 rounded-full">Creator</span>
                  ) : (
                    isOwner && (
                      <button 
                        onClick={() => handleRemoveMember(m.id)}
                        class="text-on-surface-variant hover:text-error transition-colors p-xs rounded-full cursor-pointer"
                        title="Remove member"
                      >
                        <span class="material-symbols-outlined text-[18px]">person_remove</span>
                      </button>
                    )
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Columns: Team Tasks */}
        <div class="lg:col-span-2 space-y-md">
          <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
            <h3 class="font-headline-sm text-headline-sm text-on-surface mb-md">Team Tasks</h3>
            
            {tasks.length === 0 ? (
              <div class="p-lg text-center text-on-surface-variant">
                <span class="material-symbols-outlined text-[48px] block mb-sm">task_alt</span>
                No tasks assigned to this team. Create a task!
              </div>
            ) : (
              <div class="grid grid-cols-1 md:grid-cols-2 gap-md">
                {tasks.map((task) => (
                  <div 
                    key={task.id} 
                    class="bg-surface-container-low border border-outline-variant p-md rounded-xl shadow-sm hover:border-primary transition-all flex flex-col justify-between"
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
                            onClick={() => {
                              setSelectedTask(task);
                              setIsTaskModalOpen(true);
                            }}
                            class="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                          >
                            edit
                          </button>
                          <button 
                            onClick={() => handleDeleteTask(task.id)}
                            class="material-symbols-outlined text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                          >
                            delete
                          </button>
                        </div>
                      </div>
                      <h4 class="font-headline-sm text-headline-sm text-on-surface font-semibold mb-xs">{task.title}</h4>
                      <p class="font-body-sm text-body-sm text-on-surface-variant line-clamp-3 mb-md">
                        {task.description || 'No description provided.'}
                      </p>
                    </div>

                    <div class="flex items-center justify-between border-t border-outline-variant pt-sm">
                      <div class="flex items-center gap-xs">
                        <span class="material-symbols-outlined text-on-surface-variant text-[16px]">person</span>
                        <span class="text-xs text-on-surface-variant">
                          {task.assigned_to_name || 'Unassigned'}
                        </span>
                      </div>
                      {task.due_date && (
                        <div class="flex items-center gap-xs text-xs text-on-surface-variant">
                          <span class="material-symbols-outlined text-[16px]">calendar_today</span>
                          <span>{new Date(task.due_date).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Task Creation Modal */}
      {isTaskModalOpen && (
        <TaskModal 
          isOpen={isTaskModalOpen}
          onClose={() => {
            setIsTaskModalOpen(false);
            setSelectedTask(null);
          }}
          onTaskCreated={fetchTeamDetails}
          task={selectedTask}
          defaultTeamId={id}
        />
      )}
    </div>
  );
};

export default TeamDetailPage;
