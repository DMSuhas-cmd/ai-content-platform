import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  FileText,
  Share2,
  Mail,
  ShoppingBag,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle,
  Database,
  ExternalLink,
  Zap,
  Copy,
  Check,
  Megaphone,
  GraduationCap,
  Cpu,
} from 'lucide-react';
import { getAllContent } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [contentList, setContentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  useEffect(() => {
    fetchDashboardData();
    refreshUser();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await getAllContent();
      setContentList(res.data || []);
    } catch (err) {
      console.warn('Error fetching dashboard content:', err.message);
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

  const contentCards = [
    {
      type: 'Blog Post',
      title: 'Blog Post',
      desc: 'SEO-ready articles, headlines, & in-depth guides.',
      icon: FileText,
      color: 'bg-blue-50 text-blue-600 border-blue-100',
      badge: 'Long-form',
    },
    {
      type: 'Social Media Post',
      title: 'Social Media Post',
      desc: 'Engaging captions, Twitter/X threads, & LinkedIn posts.',
      icon: Share2,
      color: 'bg-purple-50 text-purple-600 border-purple-100',
      badge: 'Viral Copy',
    },
    {
      type: 'Email',
      title: 'Email',
      desc: 'Cold outreach, sales follow-ups, and newsletters.',
      icon: Mail,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      badge: 'High CTR',
    },
    {
      type: 'Product Description',
      title: 'Product Description',
      desc: 'Compelling benefit-driven copy for eCommerce items.',
      icon: ShoppingBag,
      color: 'bg-amber-50 text-amber-600 border-amber-100',
      badge: 'eCommerce',
    },
    {
      type: 'Ad Copy',
      title: 'Ad Copy & Hooks',
      desc: 'High-converting copy for Google Ads & Meta campaigns.',
      icon: Megaphone,
      color: 'bg-rose-50 text-rose-600 border-rose-100',
      badge: 'PPC Ads',
    },
  ];

  const handleSelectType = (type) => {
    navigate(`/app/generate?type=${encodeURIComponent(type)}`);
  };

  const totalWords = contentList.reduce((acc, item) => acc + (item.wordCount || 0), 0);

  return (
    <div className="space-y-8">
      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />

      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-900 p-6 md:p-8 text-white shadow-sm">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/90 backdrop-blur-md mb-3">
            <GraduationCap className="w-3.5 h-3.5 text-brand-300" />
            <span>AI Copywriting Engine • College Project</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Welcome back, {user?.name || 'Creator'} 👋
          </h2>
          <p className="mt-2 text-sm md:text-base text-brand-100/90 leading-relaxed">
            Generate high-converting copy across multiple formats with AI. Full features unlocked with unlimited access.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/app/generate"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-brand-900 bg-white hover:bg-brand-50 shadow-sm transition-all hover:scale-[1.02]"
            >
              <Sparkles className="w-4 h-4 text-brand-600" />
              <span>Create New Content</span>
            </Link>
            <Link
              to="/app/content"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white/90 bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all"
            >
              <span>View Saved Library</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-brand-500/20 blur-2xl pointer-events-none" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Content Generated */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Saved Drafts
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-bold text-slate-900">
              {loading ? '...' : contentList.length}
            </span>
            <span className="text-xs text-emerald-600 font-medium flex items-center">
              <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> in Library
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Stored in your MongoDB account
          </p>
        </div>

        {/* Total Words Generated */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Words Synthesized
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-bold text-slate-900">
              {loading ? '...' : (user?.wordsGenerated || totalWords).toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 font-medium">words</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Across all saved copy pieces
          </p>
        </div>

        {/* Generation Access Status */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              AI Generation Quota
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-bold text-emerald-600">
              Unlimited
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Full college project access
          </p>
        </div>

        {/* AI Engine Status */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              AI Engine
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-lg font-bold text-slate-900">
              Gemini + Templates
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Multi-format intelligent generation
          </p>
        </div>
      </div>

      {/* Content Type Cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Content Formats & Templates
            </h3>
            <p className="text-xs text-slate-500">
              Click any template to auto-populate prompt parameters in the generator.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {contentCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.type}
                onClick={() => handleSelectType(card.type)}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-brand-400 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border ${card.color} group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {card.badge}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                    {card.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                    {card.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-brand-600">
                  <span>Generate</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Content Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Recent Content
            </h3>
            <p className="text-xs text-slate-500">
              Latest items saved to your personal library.
            </p>
          </div>
          <Link
            to="/app/content"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Loading recent content...</p>
          </div>
        ) : contentList.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200/80 text-center">
            <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No content generated yet</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Launch the AI Content Generator to craft and save your first piece of copy.
            </p>
            <Link
              to="/app/generate"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Create Content</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contentList.slice(0, 3).map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-100">
                      {item.contentType}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed font-mono">
                    {item.content}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Tone: <strong className="text-slate-700">{item.tone}</strong></span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(item._id, item.content)}
                      className="p-1 hover:text-brand-600 transition-colors"
                      title="Copy content"
                    >
                      {copiedId === item._id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <Link
                      to="/app/content"
                      className="font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1"
                    >
                      Library <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
