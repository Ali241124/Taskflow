import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import toast from 'react-hot-toast';
import TeamModal from '../components/TeamModal';
import MemberModal from '../components/MemberModal';
import { useAuth } from '../contexts/AuthContext';

const TeamsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [teams, setTeams] = useState([]);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [editingTeam, setEditingTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTeams = async () => {
    try {
      const res = await api.get('/teams');
      setTeams(res.data || []);
    } catch (err) {
      toast.error('Failed to load teams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleDeleteTeam = async (id, ownerId, e) => {
    e.stopPropagation(); // prevent card click navigation
    if (ownerId !== user.id) {
      toast.error('Only the team creator can delete this team');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this team? All associated tasks will be removed.')) {
      return;
    }

    try {
      await api.delete(`/teams/${id}`);
      toast.success('Team deleted successfully!');
      fetchTeams();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete team';
      toast.error(message);
    }
  };

  const handleEditTeam = (team, e) => {
    e.stopPropagation();
    if (team.created_by !== user.id) {
      toast.error('Only the team creator can edit team details');
      return;
    }
    setEditingTeam(team);
    setIsTeamModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-lg animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-headline-md text-headline-md text-on-surface">Organization Teams</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs">
            Manage and collaborate with your cross-functional teams.
          </p>
        </div>
        <button 
          onClick={() => {
            setEditingTeam(null);
            setIsTeamModalOpen(true);
          }}
          className="bg-primary text-on-primary px-md py-base rounded-lg font-label-md text-label-md flex items-center gap-xs hover:brightness-115 transition-all shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>Create Team</span>
        </button>
      </div>

      {/* Teams Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
        {teams.length === 0 ? (
          <div className="col-span-full bg-surface-container-lowest p-xl rounded-xl border border-outline-variant text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[64px] text-outline mb-sm block">group</span>
            <p className="font-body-md text-body-md mb-md">No teams found. Get started by creating your first team!</p>
            <button 
              onClick={() => setIsTeamModalOpen(true)}
              className="bg-primary text-on-primary px-md py-base rounded-lg font-label-md text-label-md hover:brightness-110 transition-colors cursor-pointer"
            >
              Create Team
            </button>
          </div>
        ) : (
          <>
            {teams.map((t) => {
              const isOwner = t.created_by === user.id;
              return (
                <div 
                  key={t.id}
                  onClick={() => navigate(`/teams/${t.id}`)}
                  className="bg-surface-container-lowest p-md rounded-xl border border-outline-variant shadow-sm flex flex-col justify-between hover:border-primary cursor-pointer transition-all duration-200"
                >
                  <div className="mb-lg">
                    <div className="flex justify-between items-start">
                      <span className={`px-sm py-xs rounded-full font-label-sm text-label-sm ${
                        isOwner ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-secondary-container text-on-secondary-container'
                      }`}>
                        {isOwner ? 'Creator' : 'Member'}
                      </span>
                      <div className="flex items-center gap-xs">
                        {isOwner && (
                          <>
                            <button 
                              onClick={(e) => handleEditTeam(t, e)}
                              className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors p-xs rounded-md"
                              title="Edit Team"
                            >
                              edit
                            </button>
                            <button 
                              onClick={(e) => handleDeleteTeam(t.id, t.created_by, e)}
                              className="material-symbols-outlined text-on-surface-variant hover:text-error transition-colors p-xs rounded-md"
                              title="Delete Team"
                            >
                              delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm mt-md">{t.name}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-sm line-clamp-2">
                      {t.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-outline-variant pt-md">
                    <div className="flex items-center gap-xs">
                      <span className="material-symbols-outlined text-on-surface-variant text-[20px]">groups</span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant mr-2">
                        {t.member_count || 1} {t.member_count === 1 ? 'member' : 'members'}
                      </span>
                      <button
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setSelectedTeam(t); 
                          setIsMemberModalOpen(true); 
                        }}
                        className="material-symbols-outlined text-primary cursor-pointer hover:brightness-110 p-xs"
                        title="Add Member"
                      >
                        person_add
                      </button>
                    </div>
                    <span className="font-label-sm text-label-sm text-primary flex items-center gap-xs">
                      <span>View details</span>
                      <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Premium Bento Side Card */}
            <div className="bg-tertiary-container text-on-tertiary-container p-md rounded-xl shadow-sm flex flex-col justify-center items-center text-center gap-md">
              <span className="material-symbols-outlined text-[48px]">auto_awesome</span>
              <h3 className="font-headline-sm text-headline-sm">Optimize Team Performance</h3>
              <p className="font-body-sm text-body-sm opacity-90">
                Unlock advanced analytics and AI-driven task distribution for your enterprise teams.
              </p>
              <button className="bg-surface-container-lowest text-tertiary px-md py-base rounded-lg font-label-md text-label-md hover:bg-surface transition-colors cursor-pointer">
                Upgrade to Pro
              </button>
            </div>
          </>
        )}
      </div>

      {/* Team Create/Edit Modal */}
      {isTeamModalOpen && (
        <TeamModal 
          isOpen={isTeamModalOpen}
          onClose={() => {
            setIsTeamModalOpen(false);
            setEditingTeam(null);
          }}
          onTeamCreated={fetchTeams}
          team={editingTeam}
        />
      )}

      {/* Member Add Modal */}
      {isMemberModalOpen && (
        <MemberModal 
          isOpen={isMemberModalOpen}
          onClose={() => {
            setIsMemberModalOpen(false);
            setSelectedTeam(null);
          }}
          onMemberAdded={fetchTeams}
          team={selectedTeam}
        />
      )}
    </div>
  );
};

export default TeamsPage;
