import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  Save,
  Copy,
  Check,
  RotateCcw,
  AlertCircle,
  FolderArchive,
  Download,
  FileCode,
  FileText,
  Zap,
  Eye,
  Edit3,
} from 'lucide-react';
import { generateAIApi, saveContent } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

const GeneratorPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [contentType, setContentType] = useState(
    searchParams.get('type') || 'Blog Post'
  );
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Professional');
  const [length, setLength] = useState('Medium (~300 words)');

  const [generatedText, setGeneratedText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [aiSource, setAiSource] = useState(null);
  const [viewMode, setViewMode] = useState('preview'); // 'preview' | 'editor'

  // Toast notification state
  const [toast, setToast] = useState({ message: '', type: 'success' });

  // Update contentType if query param changes
  useEffect(() => {
    const typeFromQuery = searchParams.get('type');
    if (typeFromQuery) {
      setContentType(typeFromQuery);
    }
  }, [searchParams]);

  const contentTypes = [
    'Blog Post',
    'Social Media Post',
    'Email',
    'Product Description',
    'Ad Copy',
  ];

  const tones = [
    'Professional',
    'Casual',
    'Persuasive',
    'Enthusiastic',
    'Witty',
    'Informative',
    'Authoritative',
  ];

  const lengths = [
    'Short (~150 words)',
    'Medium (~300 words)',
    'Long (~600 words)',
  ];

  /**
   * Invoke AI Generation API
   */
  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!topic.trim()) {
      setToast({
        message: 'Please enter a topic or prompt first.',
        type: 'error',
      });
      return;
    }

    setIsGenerating(true);

    try {
      const res = await generateAIApi({
        topic,
        contentType,
        tone,
        length,
      });

      setGeneratedText(res.data);
      setAiSource(res.source || 'AI Engine');
      refreshUser();
      setToast({
        message: '✨ Content successfully generated with AI!',
        type: 'success',
      });
    } catch (err) {
      console.error('Generation Error:', err);
      const errMsg =
        err.response?.data?.message ||
        'Failed to generate content. Please verify your prompt or API status.';
      setToast({
        message: errMsg,
        type: 'error',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * Save content to MongoDB
   */
  const handleSave = async () => {
    if (!generatedText.trim()) {
      setToast({
        message: 'No content to save! Please generate copy first.',
        type: 'error',
      });
      return;
    }

    if (!topic.trim()) {
      setToast({
        message: 'Please provide a title or topic for this content.',
        type: 'error',
      });
      return;
    }

    try {
      setIsSaving(true);
      await saveContent({
        title: topic,
        content: generatedText,
        contentType,
        tone,
      });

      setToast({
        message: '✅ Content successfully saved to your MongoDB library!',
        type: 'success',
      });

      // Reset form
      setTopic('');
      setGeneratedText('');
      setTone('Professional');
      setLength('Medium (~300 words)');
      refreshUser();
    } catch (error) {
      console.error('Save failed:', error);
      const errorMsg =
        error.response?.data?.message ||
        'Could not save to database. Please check your connection.';
      setToast({
        message: `❌ ${errorMsg}`,
        type: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Copy to clipboard helper
   */
  const handleCopy = () => {
    if (!generatedText) return;
    navigator.clipboard.writeText(generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /**
   * Download as plain text (.txt)
   */
  const handleDownloadTxt = () => {
    if (!generatedText) return;
    const element = document.createElement('a');
    const file = new Blob([generatedText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${topic.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'copy'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  /**
   * Download as Markdown (.md)
   */
  const handleDownloadMd = () => {
    if (!generatedText) return;
    const element = document.createElement('a');
    const file = new Blob([generatedText], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = `${topic.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'copy'}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleReset = () => {
    setTopic('');
    setGeneratedText('');
  };

  const wordCount = generatedText
    ? generatedText.trim().split(/\s+/).filter(Boolean).length
    : 0;

  const charCount = generatedText.length;

  const renderFormattedMarkdown = (text) => {
    if (!text || !text.trim()) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-slate-400 py-16 text-center">
          <Sparkles className="w-8 h-8 text-slate-300 mb-2" />
          <p className="text-sm font-medium">Your generated copy will render here formatted in real time.</p>
          <p className="text-xs text-slate-400 mt-1">Configure your prompt on the left and click "Generate AI Content".</p>
        </div>
      );
    }

    const lines = text.split('\n');
    return (
      <div className="space-y-2 text-slate-800 text-sm leading-relaxed">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('# ')) {
            return (
              <h1 key={idx} className="text-xl font-extrabold text-slate-900 pt-3 pb-1 border-b border-slate-100">
                {trimmed.replace('# ', '')}
              </h1>
            );
          }
          if (trimmed.startsWith('## ')) {
            return (
              <h2 key={idx} className="text-lg font-bold text-slate-900 pt-2.5 pb-1">
                {trimmed.replace('## ', '')}
              </h2>
            );
          }
          if (trimmed.startsWith('### ')) {
            return (
              <h3 key={idx} className="text-base font-semibold text-brand-900 pt-2 pb-0.5">
                {trimmed.replace('### ', '')}
              </h3>
            );
          }
          if (trimmed.startsWith('#### ')) {
            return (
              <h4 key={idx} className="text-sm font-bold text-slate-800 pt-1.5 pb-0.5">
                {trimmed.replace('#### ', '')}
              </h4>
            );
          }
          if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            return (
              <div key={idx} className="flex items-start gap-2 ml-3 my-1">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-2 shrink-0" />
                <span className="text-slate-700">{trimmed.replace(/^[•\-\*]\s*/, '')}</span>
              </div>
            );
          }
          if (trimmed.startsWith('---')) {
            return <hr key={idx} className="my-3 border-slate-200" />;
          }
          if (trimmed === '') {
            return <div key={idx} className="h-1.5" />;
          }
          return (
            <p key={idx} className="text-slate-700 leading-relaxed">
              {line}
            </p>
          );
        })}
      </div>
    );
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
            AI Content Generator
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Engineered with deep prompt models & Google Gemini to generate high-converting copy in seconds.
          </p>
        </div>
        <button
          onClick={() => navigate('/app/content')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors shadow-xs"
        >
          <FolderArchive className="w-4 h-4 text-slate-500" />
          <span>Saved Library</span>
        </button>
      </div>


      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-600" />
              <span>Prompt Parameters</span>
            </h3>
            <button
              onClick={handleReset}
              className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"
              title="Clear fields"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            {/* Content Type Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Content Type
              </label>
              <select
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-medium"
              >
                {contentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Topic, Title, or Product Concept
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. 5 Growth Hacks for B2B SaaS Startups in 2026"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Specific context produces noticeably superior AI copy.
              </p>
            </div>

            {/* Tone Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Tone of Voice
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-medium"
              >
                {tones.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Length Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Output Length
              </label>
              <select
                value={length}
                onChange={(e) => setLength(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-medium"
              >
                {lengths.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            {/* Generate Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm transition-all disabled:opacity-75 cursor-pointer shadow-brand-500/20"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Synthesizing Copy with AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate AI Content</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Engine Info Box */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-[11px] text-slate-600">
            <AlertCircle className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Dual-Engine AI:</strong> Powered by Google Gemini when configured, with contextual prompt intelligence ensuring structured output across all formats.
            </p>
          </div>
        </div>

        {/* Right Column: Generated Output, Export & Save */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col min-h-[520px]">
          {/* Header with actions */}
          <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-100 mb-4 gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Generated Copy
              </h3>
              {generatedText && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  <span>{wordCount} words</span>
                  <span>•</span>
                  <span>{charCount} chars</span>
                </div>
              )}

              {aiSource && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                    aiSource.includes('Gemini')
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                  title={
                    aiSource.includes('Gemini')
                      ? 'Synthesized via live Google Gemini API'
                      : 'Generated via built-in contextual template engine'
                  }
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      aiSource.includes('Gemini')
                        ? 'bg-emerald-500 animate-pulse'
                        : 'bg-indigo-500'
                    }`}
                  />
                  <span>Engine: {aiSource}</span>
                </span>
              )}
            </div>

            {/* Action Bar (View Switcher, Copy & Download) */}
            <div className="flex items-center gap-2">
              {/* Tab Switcher: Preview vs Editor */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all ${
                    viewMode === 'preview'
                      ? 'bg-white text-brand-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Formatted Document View"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('editor')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all ${
                    viewMode === 'editor'
                      ? 'bg-white text-brand-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Raw Markdown Editor"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editor</span>
                </button>
              </div>

              <div className="h-4 w-px bg-slate-200" />

              <button
                onClick={handleCopy}
                disabled={!generatedText}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-40"
                title="Copy to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-semibold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                onClick={handleDownloadMd}
                disabled={!generatedText}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-40"
                title="Download as Markdown (.md)"
              >
                <FileCode className="w-3.5 h-3.5 text-brand-600" />
                <span>.MD</span>
              </button>

              <button
                onClick={handleDownloadTxt}
                disabled={!generatedText}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-40"
                title="Download as Text (.txt)"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>.TXT</span>
              </button>
            </div>
          </div>

          {/* Output Display: Either Formatted Preview or Raw Textarea */}
          <div className="flex-1 flex flex-col min-h-[380px]">
            {viewMode === 'preview' ? (
              <div className="w-full flex-1 p-5 rounded-xl border border-slate-200 bg-white overflow-y-auto max-h-[520px] shadow-xs">
                {renderFormattedMarkdown(generatedText)}
              </div>
            ) : (
              <textarea
                value={generatedText}
                onChange={(e) => setGeneratedText(e.target.value)}
                placeholder="Your AI generated copy will appear here formatted in clean Markdown. You can edit the text directly before saving."
                rows={16}
                className="w-full flex-1 p-4 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-mono resize-none leading-relaxed bg-slate-50/50 focus:bg-white"
              />
            )}
          </div>

          {/* Bottom Actions: Save to MongoDB */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              {generatedText
                ? 'Tip: You can edit or refine any section before saving.'
                : 'Click "Generate AI Content" to produce draft copy.'}
            </span>

            <button
              onClick={handleSave}
              disabled={isSaving || !generatedText}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-all disabled:opacity-40 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving to Library...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save to Library</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneratorPage;
