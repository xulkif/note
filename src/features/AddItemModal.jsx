import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { X, Type, Link, FileText, Phone, Hash, UploadCloud } from 'lucide-react';

export default function AddItemModal({ onClose }) {
    const [type, setType] = useState('note');
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let finalContent = content;
            let finalTitle = title;

            if (type === 'file' && file) {
                const fileExt = file.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const filePath = `${fileName}`;

                // Upload file to Supabase Storage
                const { error: uploadError } = await supabase.storage
                    .from('files')
                    .upload(filePath, file);

                if (uploadError) throw uploadError;

                // Get Public URL
                const { data: { publicUrl } } = supabase.storage
                    .from('files')
                    .getPublicUrl(filePath);

                finalContent = publicUrl;
                if (!finalTitle) finalTitle = file.name;
            }

            const { error } = await supabase.from('items').insert({
                type,
                title: finalTitle,
                content: finalContent,
            });

            if (error) throw error;
            onClose();
        } catch (error) {
            console.error('Error adding item:', error);
            alert(error.message || 'Error occurred while adding item.');
        } finally {
            setLoading(false);
        }
    };

    const handleSmartPaste = (e) => {
        const text = e.clipboardData.getData('text');
        if (text.startsWith('http')) {
            setType('link');
        } else if (/^\+?[\d\s-]{7,}$/.test(text)) {
            setType('number');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-purple-600">Add New Item</h2>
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

                    {type === 'file' ? (
                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-primary-500 dark:hover:border-primary-500 transition-colors">
                            <input
                                type="file"
                                id="file-upload"
                                className="hidden"
                                onChange={(e) => setFile(e.target.files[0])}
                            />
                            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                <UploadCloud size={40} className="text-gray-400" />
                                <span className="text-sm text-gray-600 dark:text-gray-300">
                                    {file ? file.name : "Click to upload a file"}
                                </span>
                                <span className="text-xs text-gray-400">
                                    Max size: 5MB
                                </span>
                            </label>
                        </div>
                    ) : (
                        <div>
                            <textarea
                                placeholder={type === 'link' ? "Paste URL here..." : "Start typing..."}
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                onPaste={handleSmartPaste}
                                required
                                rows={6}
                                className="input-field resize-none"
                            />
                        </div>
                    )}

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading || (type === 'file' && !file)}
                            className="w-full py-3 bg-gradient-to-r from-primary-500 to-purple-600 hover:from-primary-600 hover:to-purple-700 text-white rounded-lg font-medium shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Create Item'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
