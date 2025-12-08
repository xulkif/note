import { useState, useRef, useEffect } from 'react';
import { FileText, Link as LinkIcon, File as FileIcon, Phone, MoreVertical, Calendar, Hash, Edit2, Trash2, Download, Copy, Bell } from 'lucide-react';

const typeIcons = {
    note: <FileText size={20} className="text-yellow-500" />,
    link: <LinkIcon size={20} className="text-blue-500" />,
    file: <FileIcon size={20} className="text-purple-500" />,
    number: <Phone size={20} className="text-green-500" />,
    other: <Hash size={20} className="text-gray-500" />,
};

const typeColors = {
    note: 'from-yellow-400 to-orange-500',
    link: 'from-blue-400 to-cyan-500',
    file: 'from-purple-400 to-pink-500',
    number: 'from-green-400 to-emerald-500',
    other: 'from-gray-400 to-slate-500',
};

export default function ItemCard({ item, onDelete, onEdit, onSetReminder }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const date = new Date(item.created_at).toLocaleDateString();

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleCopy = () => {
        navigator.clipboard.writeText(item.content);
        setMenuOpen(false);
    };

    const handleDownload = () => {
        // For file types, download the content
        if (item.file_url) {
            window.open(item.file_url, '_blank');
        } else {
            // For text content, create a blob and download
            // If content is a URL (type 'file' old format or 'link'), open it
            if (item.type === 'file' && item.content.startsWith('http')) {
                window.open(item.content, '_blank');
            } else {
                const blob = new Blob([item.content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${item.title || 'untitled'}.txt`;
                a.click();
                URL.revokeObjectURL(url);
            }
        }
        setMenuOpen(false);
    };

    return (
        <div className="card group relative hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            {/* Gradient accent bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-xl bg-gradient-to-r ${typeColors[item.type] || typeColors.other}`} />

            {/* Menu Button */}
            <div className="absolute top-4 right-4" ref={menuRef}>
                <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                    <MoreVertical size={18} />
                </button>

                {/* Dropdown Menu */}
                {menuOpen && (
                    <div className="absolute right-0 top-8 w-44 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 overflow-hidden">
                        <button
                            onClick={() => { onEdit(); setMenuOpen(false); }}
                            className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                        >
                            <Edit2 size={16} className="text-blue-500" />
                            Edit
                        </button>
                        <button
                            onClick={() => { onSetReminder && onSetReminder(); setMenuOpen(false); }}
                            className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                        >
                            <Bell size={16} className="text-yellow-500" />
                            Set Reminder
                        </button>
                        <button
                            onClick={handleCopy}
                            className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                        >
                            <Copy size={16} className="text-gray-500" />
                            Copy
                        </button>
                        {(item.type === 'file' || item.type === 'note') && (
                            <button
                                onClick={handleDownload}
                                className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                <Download size={16} className="text-purple-500" />
                                Download
                            </button>
                        )}
                        <hr className="border-gray-200 dark:border-gray-700" />
                        <button
                            onClick={() => { onDelete(); setMenuOpen(false); }}
                            className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                            <Trash2 size={16} />
                            Delete
                        </button>
                    </div>
                )}
            </div>

            <div className="flex items-start mb-3 pt-2">
                <div className={`p-2 rounded-lg bg-gradient-to-br ${typeColors[item.type] || typeColors.other} bg-opacity-10 mr-3`}>
                    {typeIcons[item.type] || typeIcons.other}
                </div>
                <div className="flex-1 min-w-0 pr-8">
                    <h3 className="font-semibold text-base md:text-lg line-clamp-1">{item.title || 'Untitled'}</h3>
                    <p className="text-xs text-gray-400 flex items-center mt-1">
                        <Calendar size={12} className="mr-1 flex-shrink-0" /> {date}
                    </p>
                </div>
            </div>

            <div className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3 min-h-[3rem]">
                {item.type === 'link' ? (
                    <a href={item.content} target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline break-all">
                        {item.content}
                    </a>
                ) : item.type === 'file' ? (
                    <div className="flex items-center p-2 bg-gray-100 dark:bg-slate-700 rounded text-xs">
                        <FileIcon size={14} className="mr-2 flex-shrink-0" />
                        <span className="truncate">{item.content.split('/').pop()}</span>
                    </div>
                ) : (
                    item.content
                )}
            </div>

            {item.tags && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {item.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 text-xs bg-gradient-to-r from-primary-500/10 to-purple-600/10 text-primary-600 dark:text-primary-400 rounded-full">
                            #{tag}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}
