import { useState } from 'react';
import { Check, MailOpen, Trash2 } from 'lucide-react';
import { deleteContactMessage, toggleMessageRead } from '../../lib/api';
import { formatDisplayDate } from '../../lib/security';
import type { ContactMessageRecord } from '../../types/database';

interface AdminMessagesPanelProps {
  messages: ContactMessageRecord[];
  onChanged: () => Promise<void>;
}

export function AdminMessagesPanel({ messages, onChanged }: AdminMessagesPanelProps) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = messages.filter((m) => {
    if (filter === 'unread') return !m.is_read;
    if (filter === 'read') return m.is_read;
    return true;
  });

  const handleToggle = async (msg: ContactMessageRecord) => {
    setFeedback(null);
    try {
      await toggleMessageRead(msg.id, !msg.is_read);
      await onChanged();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to update message.');
    }
  };

  const handleDelete = async (msg: ContactMessageRecord) => {
    setFeedback(null);
    try {
      await deleteContactMessage(msg.id);
      setConfirmDeleteId(null);
      await onChanged();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to delete message.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Contact Messages</h2>
          <p className="text-sm text-slate-600">
            Inquiries submitted securely through the public Contact Us page.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {(['all', 'unread', 'read'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors ${
                filter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {feedback}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-sm text-slate-600">No messages in this view.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-xl border p-6 transition-colors ${
                msg.is_read
                  ? 'border-slate-200 bg-white'
                  : 'border-[#1D6FF2]/40 bg-blue-50/30'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-3">
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">
                    {msg.is_read ? 'Read' : 'Unread'} ·{' '}
                    <span className="tabular-nums">{formatDisplayDate(msg.created_at)}</span>
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900">{msg.subject}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    From <strong className="text-slate-900">{msg.name}</strong> ({msg.email})
                    {msg.phone ? ` · ${msg.phone}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {confirmDeleteId === msg.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleDelete(msg)}
                        className="min-h-[36px] px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleToggle(msg)}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-slate-200 bg-white hover:border-[#1D6FF2] text-xs font-semibold text-slate-700"
                      >
                        {msg.is_read ? (
                          <>
                            <MailOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            Mark Unread
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Mark Read
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(msg.id)}
                        aria-label={`Delete message from ${msg.name}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white hover:border-red-300 text-slate-600 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line pt-3 border-t border-slate-200/70">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
