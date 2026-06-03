import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  
  // Profile inputs
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState('Passionate about efficient workflows and team collaboration.');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password inputs
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }

    setProfileLoading(true);
    try {
      const res = await api.put('/auth/profile', { name: name.trim() });
      setUser(res.data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile';
      toast.error(msg);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast.error('All password fields are required');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setPasswordLoading(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      toast.success('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password';
      toast.error(msg);
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div class="max-w-[800px] mx-auto space-y-xl animate-in fade-in duration-300">
      
      {/* Profile Header Area */}
      <section class="flex flex-col md:flex-row items-center gap-lg">
        <div class="relative group">
          <div class="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-surface-container-highest shadow-xl bg-primary-container text-primary font-bold flex items-center justify-center text-display">
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>
        </div>
        <div class="text-center md:text-left">
          <h2 class="font-headline-lg text-headline-lg text-on-surface">{user?.name}</h2>
          <p class="font-body-lg text-body-lg text-on-surface-variant">Team Member • {user?.email}</p>
          <div class="mt-md flex gap-base justify-center md:justify-start">
            <span class="px-sm py-1 bg-primary-container/20 text-on-primary-fixed-variant border border-primary/20 rounded-full font-label-sm text-label-sm">Active</span>
            <span class="px-sm py-1 bg-surface-container-highest text-on-surface-variant rounded-full font-label-sm text-label-sm">Enterprise Account</span>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-gutter">
        {/* Profile Form */}
        <div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant/30 shadow-sm">
          <div class="flex items-center gap-md mb-lg">
            <div class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <span class="material-symbols-outlined">person</span>
            </div>
            <h3 class="font-headline-sm text-headline-sm text-on-surface">Personal Information</h3>
          </div>
          
          <form onSubmit={handleUpdateProfile} class="space-y-md">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div class="space-y-xs">
                <label class="font-label-md text-label-md text-on-surface-variant">Full Name</label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  class="w-full px-md py-3 bg-surface-container-low border border-outline-variant/30 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-body-md text-body-md outline-none"
                />
              </div>
              <div class="space-y-xs">
                <label class="font-label-md text-label-md text-on-surface-variant">Email Address (Read-only)</label>
                <input 
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  class="w-full px-md py-3 bg-surface rounded-lg border border-outline-variant/30 text-outline cursor-not-allowed font-body-md text-body-md outline-none"
                />
              </div>
            </div>

            <div class="space-y-xs">
              <label class="font-label-md text-label-md text-on-surface-variant">Bio</label>
              <textarea 
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows="3"
                class="w-full px-md py-3 bg-surface-container-low border border-outline-variant/30 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-body-md text-body-md resize-none outline-none"
              ></textarea>
            </div>

            <div class="pt-md flex justify-end">
              <button 
                type="submit"
                disabled={profileLoading}
                class="px-lg py-md border border-primary text-primary font-label-md text-label-md rounded-lg hover:bg-primary/5 transition-colors active:scale-95 duration-150 cursor-pointer disabled:opacity-50"
              >
                {profileLoading ? 'Updating...' : 'Update Profile'}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Form */}
        <div class="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant/30 shadow-sm">
          <div class="flex items-center gap-md mb-lg">
            <div class="w-10 h-10 rounded-lg bg-tertiary/10 flex items-center justify-center text-tertiary">
              <span class="material-symbols-outlined">security</span>
            </div>
            <h3 class="font-headline-sm text-headline-sm text-on-surface">Change Password</h3>
          </div>

          <form onSubmit={handleUpdatePassword} class="space-y-md">
            <div class="space-y-xs">
              <label class="font-label-md text-label-md text-on-surface-variant">Current Password</label>
              <input 
                type="password"
                placeholder="••••••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                class="w-full px-md py-3 bg-surface-container-low border border-outline-variant/30 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-body-md text-body-md outline-none"
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div class="space-y-xs">
                <label class="font-label-md text-label-md text-on-surface-variant">New Password</label>
                <input 
                  type="password"
                  placeholder="Min. 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  class="w-full px-md py-3 bg-surface-container-low border border-outline-variant/30 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-body-md text-body-md outline-none"
                />
              </div>
              <div class="space-y-xs">
                <label class="font-label-md text-label-md text-on-surface-variant">Confirm New Password</label>
                <input 
                  type="password"
                  placeholder="Confirm password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                  class="w-full px-md py-3 bg-surface-container-low border border-outline-variant/30 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-body-md text-body-md outline-none"
                />
              </div>
            </div>

            <div class="p-md bg-surface-container rounded-lg flex items-start gap-md border border-outline-variant">
              <span class="material-symbols-outlined text-outline">info</span>
              <p class="font-body-sm text-body-sm text-on-surface-variant">
                Password must contain at least one uppercase letter, one special character, and be at least 8 characters for security.
              </p>
            </div>

            <div class="pt-md flex justify-end">
              <button 
                type="submit"
                disabled={passwordLoading}
                class="px-lg py-md bg-primary text-on-primary font-label-md text-label-md rounded-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {passwordLoading ? 'Updating Password...' : 'Save Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
