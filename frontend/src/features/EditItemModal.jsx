import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { X, Type, Link, FileText, Phone, Hash } from 'lucide-react';

export default function EditItemModal({ item, onClose }) {
    const [type, setType] = useState(item.type || 'note');
    const [title, setTitle] = useState(item.title || '');
    const [content, setContent] = useState(item.content || '');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase
                .from('items')
                .update({ type, title, content, updated_at: new Date().toISOString() })
                .eq('id', item.id);

            if (error) throw error;
            onClose();
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-purple-600">Edit Item</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {/* Type Selector */}
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {[
                            { id: 'note', icon: Type, label: 'Note' },
                            { id: 'link', icon: Link, label: 'Link' },
                            { id: 'file', icon: FileText, label: 'File' },
                            { id: 'number', icon: Phone, label: 'Number' },
                            { id: 'other', icon: Hash, label: 'Other' },
                        ].map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => setType(t.id)}
                                className={`flex items-center px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${type === t.id
                                        ? 'bg-gradient-to-r from-primary-500 to-purple-600 text-white shadow-md'
                                        : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                                    }`}
                            >
                                <t.icon size={16} className="mr-2" />
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div>
                        <input
                            type="text"
                            placeholder="Title (Optional)"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="input-field text-lg font-semibold"
                        />
                    </div>

                    <div>
                        <textarea
                            placeholder={type === 'link' ? "Paste URL here..." : "Start typing..."}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            required
                            rows={6}
                            className="input-field resize-none"
                        />
                    </div>

                    <div className="pt-2 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-3 bg-gradient-to-r from-primary-500 to-purple-600 hover:from-primary-600 hover:to-purple-700 text-white rounded-lg font-medium shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
