import { useState } from 'react';
import { UploadCloud, X } from 'lucide-react';

export default function SubmissionModal({ task, isOpen, onClose, onSubmit }) {
  const [note, setNote] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [files, setFiles] = useState([]);
  const [markCompleted, setMarkCompleted] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !task) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (files.length === 0 && !note.trim() && !externalUrl.trim()) {
      setError('Attach at least one screenshot/document, a link, or a work note.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('note', note.trim());
      formData.append('externalUrl', externalUrl.trim());
      formData.append('markCompleted', String(markCompleted));
      for (const file of files) {
        formData.append('files', file);
      }
      await onSubmit(task._id, formData);
      setNote('');
      setExternalUrl('');
      setFiles([]);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload work submission.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Submit Proof of Work</h3>
            <p className="text-xs text-slate-500 mt-0.5">{task.title}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Upload Screenshots or Documents (max 5 files, 10MB each)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center hover:border-brand-500 hover:bg-brand-50/40 transition">
              <UploadCloud className="h-7 w-7 text-brand-600 mb-1.5" />
              <span className="text-sm font-medium text-slate-700">
                Click to select PNG, JPG, PDF, DOCX, PPTX, or ZIP
              </span>
              <span className="text-xs text-slate-500 mt-0.5">
                Stored securely via Cloudinary (or local storage in dev)
              </span>
              <input
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.zip"
                onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
                className="hidden"
              />
            </label>
            {files.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs text-slate-600">
                {files.map((f, idx) => (
                  <li key={`${f.name}-${idx}`} className="flex justify-between rounded bg-slate-100 px-2.5 py-1">
                    <span className="truncate font-medium">{f.name}</span>
                    <span className="text-slate-500 shrink-0 ml-2">
                      {(f.size / 1024).toFixed(1)} KB
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Work Summary Note
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Describe what you built, tested, or documented..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Reference Link (optional — GitHub PR, Figma, Google Doc)
            </label>
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={markCompleted}
              onChange={(e) => setMarkCompleted(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>Mark this task as Completed after submitting proof</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting ? 'Uploading...' : 'Submit Proof'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
