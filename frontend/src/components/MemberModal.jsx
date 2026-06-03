import React, { useState } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const MemberModal = ({ isOpen, onClose, team, onMemberAdded }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter an email');
      return;
    }
    setLoading(true);
    try {
      // Assuming backend endpoint exists: POST /teams/:id/members with {email}
      await api.post(`/teams/${team.id}/members`, { email });
      toast.success('Member added successfully');
      setEmail('');
      onMemberAdded && onMemberAdded();
      onClose();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to add member';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-surface-container-highest p-lg rounded-xl shadow-lg w-full max-w-md">
        <h2 className="font-headline-md mb-md">Add Member to {team?.name}</h2>
        <form onSubmit={handleSubmit} className="space-y-sm">
          <input
            type="email"
            placeholder="Member email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-sm border rounded"
            required
          />
          <div className="flex justify-end gap-sm mt-md">
            <button
              type="button"
              onClick={onClose}
              className="px-md py-sm rounded bg-surface-container-lowest text-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-md py-sm rounded bg-primary text-on-primary"
            >
              {loading ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MemberModal;
