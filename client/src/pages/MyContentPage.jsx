import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderArchive,
  Sparkles,
  Search,
  Filter,
  Copy,
  Check,
  Calendar,
  RefreshCw,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Edit3,
  Trash2,
  Download,
  FileCode,
  FileText,
  X,
  History,
  Save,
} from 'lucide-react';
import {
  getAllContent,
  updateContentApi,
  deleteContentApi,
} from '../services/api';
import Toast from '../components/Toast';

const MyContentPage = () => {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [copiedId, setCopiedId] = useState(null);
  const [expandedCards, setExpandedCards] = useState({});
  const [toast, setToast] = useState({ message: '', type: 'success' });

  // Edit Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete Confirmation State
  const [deletingId, setDeletingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filterOptions = [
    'All',
    'Blog Post',
    'Social Media Post',
    'Email',
    'Product Description',
    'Ad Copy',
  ];

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAllContent();
      setContents(res.data || []);
    } catch (err) {
      console.error('Error fetching content:', err);
      setError(
        err.response?.data?.message ||
          'Unable to load content from MongoDB. Please check database connectivity.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setToast({ message: 'Content copied to clipboard!', type: 'success' });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleExpand = (id) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleDownloadMd = (item) => {
    const file = new Blob([item.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadTxt = (item) => {
    const file = new Blob([item.content], { type: 'text/plain' });
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Open Edit Modal
  const openEditModal = (item) => {
    setEditingItem({
      _id: item._id,
      title: item.title,
      content: item.content,
      contentType: item.contentType,
      tone: item.tone,
    });
  };

  // Submit Content Update
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      setIsUpdating(true);
      const res = await updateContentApi(editingItem._id, {
        title: editingItem.title,
        content: editingItem.content,
        contentType: editingItem.contentType,
        tone: editingItem.tone,
      });

      setContents((prev) =>
        prev.map((c) => (c._id === editingItem._id ? res.data : c))
      );
      setEditingItem(null);
      setToast({ message: 'Content updated successfully!', type: 'success' });
    } catch (err) {
      console.error('Update failed:', err);
      setToast({
        message: err.response?.data?.message || 'Failed to update content.',
        type: 'error',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Confirm and Execute Deletion
  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      setIsDeleting(true);
      await deleteContentApi(deletingId);
      setContents((prev) => prev.filter((c) => c._id !== deletingId));
      setDeletingId(null);
      setToast({ message: 'Content deleted from library.', type: 'success' });
    } catch (err) {
      console.error('Delete failed:', err);
      setToast({
        message: err.response?.data?.message || 'Failed to delete content.',
        type: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter and search logic
  const filteredContents = contents.filter((item) => {
    const matchesFilter =
      selectedFilter === 'All' || item.contentType === selectedFilter;
    const matchesSearch =
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tone?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getBadgeColor = (type) => {
    switch (type) {
      case 'Blog Post':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Social Media Post':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Email':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Product Description':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Ad Copy':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            My Content Library
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Organize, edit, export, and manage your AI copy saved in MongoDB.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchContent}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 shadow-xs transition-colors"
            title="Refresh database records"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            to="/app/generate"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm transition-colors shadow-brand-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate New</span>
          </Link>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, keywords, tone..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all bg-slate-50/50 focus:bg-white text-slate-800"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {filterOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => setSelectedFilter(opt)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                selectedFilter === opt
                  ? 'bg-brand-600 text-white font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Content Rendering Logic */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs animate-pulse space-y-3"
            >
              <div className="flex justify-between">
                <div className="h-4 bg-slate-200 rounded w-24" />
                <div className="h-4 bg-slate-200 rounded w-16" />
              </div>
              <div className="h-5 bg-slate-200 rounded w-3/4" />
              <div className="space-y-2 pt-2">
                <div className="h-3 bg-slate-100 rounded" />
                <div className="h-3 bg-slate-100 rounded" />
                <div className="h-3 bg-slate-100 rounded w-5/6" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-rose-50/80 border border-rose-200 rounded-2xl p-8 text-center max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-rose-900">Database Connection Notice</h3>
          <p className="text-xs text-rose-700 mt-2 leading-relaxed">{error}</p>
          <button
            onClick={fetchContent}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Reconnecting</span>
          </button>
        </div>
      ) : filteredContents.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center max-w-lg mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-4">
            <FolderArchive className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {searchQuery || selectedFilter !== 'All'
              ? 'No matching content found'
              : 'No content saved yet'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
            {searchQuery || selectedFilter !== 'All'
              ? 'Try adjusting your search terms or filter selections above.'
              : 'Head over to the AI Content Generator to craft and save your first piece of copy.'}
          </p>
          <div className="mt-6">
            <Link
              to="/app/generate"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm shadow-brand-500/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch Content Generator</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredContents.map((item) => {
            const isExpanded = expandedCards[item._id];
            const wordCount =
              item.wordCount ||
              (item.content
                ? item.content.trim().split(/\s+/).filter(Boolean).length
                : 0);

            return (
              <div
                key={item._id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Badges & Card Actions */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${getBadgeColor(
                        item.contentType
                      )}`}
                    >
                      {item.contentType}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1 rounded text-slate-400 hover:text-brand-600 hover:bg-slate-100 transition-colors"
                        title="Edit Content"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingId(item._id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete Content"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-slate-900 tracking-tight mb-2">
                    {item.title}
                  </h3>

                  {/* Content Preview */}
                  <div className="text-xs text-slate-600 leading-relaxed font-mono whitespace-pre-line bg-slate-50/70 p-3 rounded-xl border border-slate-100 max-h-56 overflow-y-auto">
                    {isExpanded
                      ? item.content
                      : item.content.slice(0, 180) +
                        (item.content.length > 180 ? '...' : '')}
                  </div>

                  {item.content.length > 180 && (
                    <button
                      onClick={() => toggleExpand(item._id)}
                      className="mt-2 text-[11px] font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-0.5"
                    >
                      {isExpanded ? (
                        <>
                          <span>Show Less</span>
                          <ChevronUp className="w-3 h-3" />
                        </>
                      ) : (
                        <>
                          <span>Read Full Content</span>
                          <ChevronDown className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Footer details, Download & Copy */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                    <span className="text-slate-600 font-medium">{item.tone}</span>
                    <span>•</span>
                    <span>{wordCount}w</span>
                    {item.history && item.history.length > 1 && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-0.5 text-brand-600">
                          <History className="w-3 h-3" />
                          v{item.history.length}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDownloadMd(item)}
                      className="p-1 text-slate-400 hover:text-brand-600 transition-colors"
                      title="Download Markdown (.md)"
                    >
                      <FileCode className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDownloadTxt(item)}
                      className="p-1 text-slate-400 hover:text-slate-700 transition-colors"
                      title="Download Text (.txt)"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleCopy(item._id, item.content)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-slate-600 hover:text-brand-600 hover:bg-brand-50 transition-colors ml-1"
                      title="Copy full content"
                    >
                      {copiedId === item._id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EDIT CONTENT MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-brand-600" />
                <span>Edit Saved Content</span>
              </h3>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Title or Topic
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Format
                  </label>
                  <select
                    value={editingItem.contentType}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, contentType: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white"
                  >
                    {filterOptions.filter((f) => f !== 'All').map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Tone
                  </label>
                  <input
                    type="text"
                    value={editingItem.tone}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, tone: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Content Body
                </label>
                <textarea
                  rows={10}
                  required
                  value={editingItem.content}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, content: e.target.value })
                  }
                  className="w-full p-3 text-sm font-mono rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-xs disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isUpdating ? 'Saving...' : 'Save Revisions'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">Delete Content</h4>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete this content item? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyContentPage;
