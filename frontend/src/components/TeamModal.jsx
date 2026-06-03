import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const TeamModal = ({ isOpen, onClose, onTeamCreated, team = null }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (team) {
      setName(team.name || '');
      setDescription(team.description || '');
    } else {
      setName('');
      setDescription('');
    }
  }, [team, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Team name is required');
      return;
    }

    setLoading(true);
    const payload = {
      name: name.trim(),
      description: description.trim(),
    };

    try {
      if (team) {
        await api.put(`/teams/${team.id}`, payload);
        toast.success('Team updated successfully!');
      } else {
        await api.post('/teams', payload);
        toast.success('Team created successfully!');
      }
      onTeamCreated();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save team';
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
      <div class="relative bg-surface-container-lowest w-full max-w-[560px] rounded-xl shadow-2xl overflow-hidden border border-outline-variant animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div class="px-md pt-lg pb-md flex justify-between items-start">
          <div class="flex flex-col gap-xs">
            <div class="w-12 h-12 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container mb-xs">
              <span class="material-symbols-outlined">group_add</span>
            </div>
            <h2 class="font-headline-md text-headline-md text-on-surface">
              {team ? 'Edit Team Details' : 'Create a new team'}
            </h2>
            <p class="font-body-sm text-body-sm text-on-surface-variant">
              Build a space for your colleagues to collaborate on shared tasks and projects.
            </p>
          </div>
          <button 
            onClick={onClose}
            class="text-on-surface-variant hover:bg-surface-container p-2 rounded-full transition-colors cursor-pointer"
          >
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div class="px-md py-base space-y-md">
            <div class="flex flex-col gap-xs">
              <label class="font-label-md text-label-md text-on-surface" htmlFor="team-name">Team Name</label>
              <input 
                type="text"
                id="team-name"
                placeholder="e.g. Design Strategy"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                class="w-full h-12 px-md bg-surface-container-low border-transparent focus:border-primary focus:ring-0 rounded-lg text-body-md transition-all outline-none"
              />
            </div>

            <div class="flex flex-col gap-xs">
              <label class="font-label-md text-label-md text-on-surface" htmlFor="team-desc">Team Description</label>
              <textarea 
                id="team-desc"
                placeholder="Briefly describe what this team will focus on..."
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                class="w-full p-md bg-surface-container-low border-transparent focus:border-primary focus:ring-0 rounded-lg text-body-md resize-none transition-all outline-none"
              ></textarea>
            </div>

            {/* Info Section */}
            <div class="flex gap-sm p-sm bg-secondary-container bg-opacity-50 rounded-lg border border-outline-variant">
              <span class="material-symbols-outlined text-on-secondary-container">info</span>
              <p class="font-body-sm text-body-sm text-on-secondary-container">
                Teams serve as the collaboration unit. Once created, you can invite colleagues and assign them tasks.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div class="px-md py-lg mt-md flex justify-end gap-md">
            <button 
              type="button"
              onClick={onClose}
              class="px-md py-base rounded-lg font-label-md text-label-md text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={loading}
              class="bg-primary text-on-primary px-xl py-base rounded-lg font-label-md text-label-md hover:brightness-110 transition-all active:scale-95 shadow-sm cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Saving...' : team ? 'Save Changes' : 'Create Team'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeamModal;
