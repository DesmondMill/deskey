'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, Calendar, MessageSquare, Paperclip, CheckSquare, X, Plus, Users, Tag, CheckCircle, Clock, Pin, Trash2 } from 'lucide-react';
import { useAppStore, Card } from '@/lib/store';
import { useToast } from '@/components/ToastProvider';
import LabelSelector from './LabelSelector';
import MemberSelector from './MemberSelector';

type Activity = {
  id: string;
  action: string;
  details: string | null;
  createdAt: string;
  user: {
    name: string;
    avatar?: string | null;
  };
};

export default function CardModal() {
  const { 
    isCardModalOpen, 
    currentCard, 
    closeCardModal, 
    updateCard, 
    user,
    addComment: addCommentToStore,
    addChecklist: addChecklistToStore,
    addChecklistItem: addChecklistItemToStore,
    updateChecklistItem,
    deleteChecklist,
    deleteChecklistItem,
    deleteCard,
    archiveCard
  } = useAppStore();
  const { addToast } = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [activeTab, setActiveTab] = useState('details');
  const [showMemberSelector, setShowMemberSelector] = useState(false);
  const [showLabelSelector, setShowLabelSelector] = useState(false);
  const [showChecklistForm, setShowChecklistForm] = useState(false);
  const [newChecklistTitle, setNewChecklistTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [showDueDatePicker, setShowDueDatePicker] = useState(false);
  const [newChecklistItems, setNewChecklistItems] = useState<{ [key: string]: string }>({});
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isActivitiesLoading, setIsActivitiesLoading] = useState(false);

  useEffect(() => {
    if (currentCard) {
      setTitle(currentCard.title);
      setDescription(currentCard.description || '');
      fetchActivities();
    }
  }, [currentCard]);

  const fetchActivities = async () => {
    if (!currentCard) return;
    setIsActivitiesLoading(true);
    try {
      const res = await fetch(`/api/activities?cardId=${currentCard.id}`);
      const data = await res.json();
      setActivities(data);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setIsActivitiesLoading(false);
    }
  };

  if (!isCardModalOpen || !currentCard) return null;

  const saveChanges = async () => {
    await updateCard(currentCard.id, { title, description });
    addToast('Card updated successfully', 'success');
    fetchActivities(); // Refresh activities after change
  };

  const addComment = async () => {
    if (!newComment.trim() || !user) return;
    
    await addCommentToStore(currentCard.id, newComment.trim());
    setNewComment('');
    addToast('Comment added', 'success');
    fetchActivities(); // Refresh activities after comment
  };

  const toggleChecklistItem = async (checklistId: string, itemId: string, completed: boolean) => {
    await updateChecklistItem(itemId, { completed: !completed });
  };

  const addChecklist = async () => {
    if (!newChecklistTitle.trim()) return;
    
    await addChecklistToStore(currentCard.id, newChecklistTitle.trim());
    setNewChecklistTitle('');
    setShowChecklistForm(false);
    addToast('Checklist added', 'success');
  };

  const addChecklistItem = async (checklistId: string) => {
    const itemText = newChecklistItems[checklistId];
    if (!itemText?.trim()) return;

    await addChecklistItemToStore(checklistId, itemText.trim());
    setNewChecklistItems({ ...newChecklistItems, [checklistId]: '' });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-[#1D2125] rounded-xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 flex items-start justify-between border-b border-gray-100 dark:border-gray-800">
          <div className="flex-1 pr-8">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Pin className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={saveChanges}
                className="text-xl font-bold text-gray-900 dark:text-gray-100 bg-transparent border-none focus:ring-2 focus:ring-blue-500 rounded px-1 -ml-1 w-full"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 ml-10">
              in list <span className="underline cursor-pointer">To Do</span>
            </p>
          </div>
          <button
            onClick={closeCardModal}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-8">
            {/* Main Content */}
            <div className="space-y-8">
              {/* Badges Section */}
              <div className="flex flex-wrap gap-6">
                {currentCard.members.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">Members</h3>
                    <div className="flex -space-x-1">
                      {currentCard.members.map((member) => (
                        <div
                          key={member.id}
                          className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-[#1D2125] flex items-center justify-center overflow-hidden"
                          title={member.name}
                        >
                          {member.avatar ? (
                            <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
                              {member.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                      ))}
                      <button 
                        onClick={() => setShowMemberSelector(true)}
                        className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 border-2 border-white dark:border-[#1D2125] flex items-center justify-center text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {currentCard.labels.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">Labels</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {currentCard.labels.map((label) => (
                        <span
                          key={label.id}
                          className="h-8 px-3 flex items-center text-xs font-semibold rounded text-white shadow-sm"
                          style={{ backgroundColor: label.color }}
                        >
                          {label.name}
                        </span>
                      ))}
                      <button 
                        onClick={() => setShowLabelSelector(true)}
                        className="h-8 w-8 flex items-center justify-center rounded bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {currentCard.dueDate && (
                  <div>
                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">Due Date</h3>
                    <div className="h-8 px-3 flex items-center gap-2 text-sm font-medium rounded bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                      <Clock className="w-4 h-4" />
                      {new Date(currentCard.dueDate).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <Pin className="w-5 h-5 text-gray-500" />
                  <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">Description</h3>
                  {description && (
                    <button className="ml-auto text-xs font-medium px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                      Edit
                    </button>
                  )}
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={saveChanges}
                  placeholder="Add a more detailed description..."
                  className="w-full p-3 text-sm bg-gray-50 dark:bg-gray-900/50 border border-transparent focus:border-blue-500 dark:focus:border-blue-500 rounded-lg focus:ring-0 text-gray-700 dark:text-gray-300 transition-all min-h-[120px]"
                />
              </div>

              {/* Checklists */}
              {currentCard.checklists.map((checklist) => {
                const completed = checklist.items.filter(item => item.completed).length;
                const total = checklist.items.length;
                const progress = total > 0 ? (completed / total) * 100 : 0;
                
                return (
                  <div key={checklist.id} className="group/checklist">
                    <div className="flex items-center gap-3 mb-3">
                      <CheckSquare className="w-5 h-5 text-gray-500" />
                      <h3 className="text-base font-bold text-gray-800 dark:text-gray-200 flex-1">{checklist.title}</h3>
                      <button
                        onClick={() => deleteChecklist(checklist.id)}
                        className="text-xs font-medium px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors"
                      >
                        Delete
                      </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-xs font-bold text-gray-500 w-8">{Math.round(progress)}%</span>
                      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1 ml-8">
                      {checklist.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 group/item p-2 -ml-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => toggleChecklistItem(checklist.id, item.id, item.completed)}
                            className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 bg-transparent"
                          />
                          <span className={`text-sm flex-1 ${item.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                            {item.text}
                          </span>
                          <button
                            onClick={() => deleteChecklistItem(item.id)}
                            className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      
                      <div className="pt-2">
                        <input
                          type="text"
                          value={newChecklistItems[checklist.id] || ''}
                          onChange={(e) => setNewChecklistItems({
                            ...newChecklistItems,
                            [checklist.id]: e.target.value
                          })}
                          placeholder="Add an item..."
                          className="w-full px-3 py-2 text-sm bg-transparent border border-transparent focus:border-blue-500 rounded-lg focus:ring-0 text-gray-700 dark:text-gray-300 transition-all"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') addChecklistItem(checklist.id);
                          }}
                        />
                        {newChecklistItems[checklist.id] && (
                          <div className="flex gap-2 mt-2">
                            <button
                              onClick={() => addChecklistItem(checklist.id)}
                              className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                            >
                              Add item
                            </button>
                            <button
                              onClick={() => setNewChecklistItems({ ...newChecklistItems, [checklist.id]: '' })}
                              className="px-3 py-1.5 text-xs font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Activity Feed */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="w-5 h-5 text-gray-500" />
                  <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">Activity</h3>
                  <button 
                    onClick={() => fetchActivities()}
                    className="ml-auto text-xs font-medium px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    Refresh
                  </button>
                </div>

                {/* Comment Box */}
                <div className="flex gap-3 mb-8">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Write a comment..."
                      className="w-full p-3 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-700 dark:text-gray-300 shadow-sm transition-all"
                    />
                    {newComment.trim() && (
                      <button
                        onClick={addComment}
                        className="mt-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md transition-all active:scale-95"
                      >
                        Save
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400 text-xs font-bold flex-shrink-0 border border-white dark:border-gray-700">
                        {activity.user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-800 dark:text-gray-200">
                          <span className="font-bold">{activity.user.name}</span>
                          <span className="text-gray-500 dark:text-gray-400 ml-1">
                            {activity.action === 'COMMENTED' ? 'commented' : 
                             activity.action === 'RENAMED_CARD' ? 'renamed this card' :
                             activity.action === 'MOVED_CARD' ? 'moved this card' :
                             activity.action === 'UPDATED_DESCRIPTION' ? 'updated the description' :
                             activity.action === 'SET_DUE_DATE' ? 'set a due date' :
                             activity.action.toLowerCase().replace('_', ' ')}
                          </span>
                        </p>
                        {activity.action === 'COMMENTED' ? (
                          <div className="mt-2 p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-lg shadow-sm text-sm text-gray-700 dark:text-gray-300">
                            {activity.details}
                          </div>
                        ) : activity.details && (
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-1">
                            {activity.details}
                          </p>
                        )}
                        <p className="text-[10px] font-medium text-gray-400 dark:text-gray-500 mt-1 uppercase">
                          {new Date(activity.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {activities.length === 0 && !isActivitiesLoading && (
                    <div className="text-center py-8">
                      <Clock className="w-8 h-8 text-gray-200 dark:text-gray-800 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">No activity yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar Actions */}
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-3">Add to card</h3>
                <div className="grid grid-cols-1 gap-2">
                  <button 
                    onClick={() => setShowMemberSelector(true)}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  >
                    <Users className="w-4 h-4" />
                    <span>Members</span>
                  </button>
                  <button 
                    onClick={() => setShowLabelSelector(true)}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  >
                    <Tag className="w-4 h-4" />
                    <span>Labels</span>
                  </button>
                  <button 
                    onClick={() => setShowChecklistForm(true)}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  >
                    <CheckSquare className="w-4 h-4" />
                    <span>Checklist</span>
                  </button>
                  <button 
                    onClick={() => setShowDueDatePicker(true)}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  >
                    <Clock className="w-4 h-4" />
                    <span>Dates</span>
                  </button>
                  <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors cursor-not-allowed opacity-50">
                    <Paperclip className="w-4 h-4" />
                    <span>Attachment</span>
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-3">Actions</h3>
                <div className="grid grid-cols-1 gap-2">
                  <button 
                    onClick={async () => {
                      await archiveCard(currentCard.id);
                      addToast('Card archived', 'success');
                      closeCardModal();
                    }}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span>Archive</span>
                  </button>
                  <button 
                    onClick={async () => {
                      if (window.confirm('Delete this card? This cannot be undone.')) {
                        await deleteCard(currentCard.id);
                        addToast('Card deleted', 'success');
                        closeCardModal();
                      }
                    }}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* Selectors Modals (Absolute) */}
              {showMemberSelector && (
                <div className="absolute z-30">
                  <MemberSelector
                    cardId={currentCard.id}
                    currentMembers={currentCard.members}
                    onClose={() => setShowMemberSelector(false)}
                  />
                </div>
              )}
              {showLabelSelector && (
                <div className="absolute z-30">
                  <LabelSelector
                    cardId={currentCard.id}
                    currentLabels={currentCard.labels}
                    onClose={() => setShowLabelSelector(false)}
                  />
                </div>
              )}
              {showDueDatePicker && (
                <div className="absolute z-30 mt-1 w-64 p-4 bg-white dark:bg-[#22272B] rounded-lg shadow-xl border border-gray-200 dark:border-gray-800">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Dates</span>
                    <button onClick={() => setShowDueDatePicker(false)}><X className="w-4 h-4 text-gray-500" /></button>
                  </div>
                  <input
                    type="date"
                    value={currentCard.dueDate ? new Date(currentCard.dueDate).toISOString().split('T')[0] : ''}
                    onChange={(e) => {
                      updateCard(currentCard.id, { dueDate: e.target.value || null });
                      setShowDueDatePicker(false);
                    }}
                    className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded focus:ring-2 focus:ring-blue-500 text-gray-700 dark:text-gray-300"
                  />
                  {currentCard.dueDate && (
                    <button
                      onClick={() => {
                        updateCard(currentCard.id, { dueDate: null });
                        setShowDueDatePicker(false);
                      }}
                      className="mt-4 w-full px-3 py-2 text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded hover:bg-red-100 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}

              {showChecklistForm && (
                <div className="absolute z-30 mt-1 w-64 p-4 bg-white dark:bg-[#22272B] rounded-lg shadow-xl border border-gray-200 dark:border-gray-800">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Add checklist</span>
                    <button onClick={() => setShowChecklistForm(false)}><X className="w-4 h-4 text-gray-500" /></button>
                  </div>
                  <input
                    type="text"
                    value={newChecklistTitle}
                    onChange={(e) => setNewChecklistTitle(e.target.value)}
                    placeholder="Title"
                    autoFocus
                    className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded focus:ring-2 focus:ring-blue-500 text-gray-700 dark:text-gray-300 mb-4"
                  />
                  <button
                    onClick={addChecklist}
                    className="w-full px-3 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
