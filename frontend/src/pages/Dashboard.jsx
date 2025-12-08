import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import ItemCard from '../components/ItemCard';
import AddItemModal from '../features/AddItemModal';
import EditItemModal from '../features/EditItemModal';
import ReminderModal from '../features/ReminderModal';
import { Search, Filter, Plus, ArrowUpDown, ArrowDown, ArrowUp } from 'lucide-react';

export default function Dashboard() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [sortOrder, setSortOrder] = useState('newest'); // newest, oldest, title
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [reminderItem, setReminderItem] = useState(null);

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('items')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error) setItems(data || []);
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this item?')) return;

        const itemToDelete = items.find(item => item.id === id);

        // If it's a file, delete from storage first
        if (itemToDelete && itemToDelete.type === 'file' && itemToDelete.content) {
            try {
                // Extract filename from URL
                // URL format: .../public/files/filename.ext
                const fileUrl = itemToDelete.content;
                const fileName = fileUrl.split('/').pop();

                if (fileName) {
                    await supabase.storage.from('files').remove([fileName]);
                }
            } catch (err) {
                console.error('Error deleting file from storage:', err);
            }
        }

        const { error } = await supabase.from('items').delete().eq('id', id);
        if (!error) {
            setItems(items.filter(item => item.id !== id));
        }
    };

    const handleEdit = (item) => {
        setEditingItem(item);
    };

    const handleSetReminder = (item) => {
        setReminderItem(item);
    };

    const sortedItems = [...items].sort((a, b) => {
        switch (sortOrder) {
            case 'oldest':
                return new Date(a.created_at) - new Date(b.created_at);
            case 'title':
                return (a.title || '').localeCompare(b.title || '');
            case 'newest':
            default:
                return new Date(b.created_at) - new Date(a.created_at);
        }
    });

    const filteredItems = sortedItems.filter(item => {
        const matchesSearch = (item.title?.toLowerCase() || '').includes(search.toLowerCase()) ||
            (item.content?.toLowerCase() || '').includes(search.toLowerCase());
        return matchesSearch && (filterType === 'all' ? true : item.type === filterType);
    });

    const getSortIcon = () => {
        if (sortOrder === 'newest') return <ArrowDown size={16} />;
        if (sortOrder === 'oldest') return <ArrowUp size={16} />;
        return <ArrowUpDown size={16} />;
    };

    const cycleSortOrder = () => {
        const orders = ['newest', 'oldest', 'title'];
        const currentIndex = orders.indexOf(sortOrder);
        setSortOrder(orders[(currentIndex + 1) % orders.length]);
    };

    return (
        <div className="space-y-6 pb-24 md:pb-0">
            {/* Page Header */}
            <div className="flex flex-col gap-4">
                <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-purple-600">
                    Dashboard
                </h1>

                {/* Search, Filter, Sort */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search notes, links..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="input-field pl-10"
                        />
                    </div>

                    <div className="flex gap-2">
                        {/* Sort Button */}
                        <button
                            onClick={cycleSortOrder}
                            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                            title={`Sort by: ${sortOrder}`}
                        >
                            {getSortIcon()}
                            <span className="hidden sm:inline capitalize">{sortOrder}</span>
                        </button>
                    </div>
                </div>

                {/* Type Filters */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {['all', 'note', 'link', 'file', 'number'].map(type => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize whitespace-nowrap transition-all duration-200 ${filterType === type
                                    ? 'bg-gradient-to-r from-primary-500 to-purple-600 text-white shadow-md'
                                    : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                                }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-40 bg-gray-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
                    ))}
                </div>
            ) : filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <div className="p-6 rounded-full bg-gray-100 dark:bg-slate-800 mb-4">
                        <Filter size={48} className="opacity-50" />
                    </div>
                    <p className="text-lg font-medium">No items found</p>
                    <p className="text-sm mt-1">Click the + button to create one!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {filteredItems.map(item => (
                        <ItemCard
                            key={item.id}
                            item={item}
                            onDelete={() => handleDelete(item.id)}
                            onEdit={() => handleEdit(item)}
                            onSetReminder={() => handleSetReminder(item)}
                        />
                    ))}
                </div>
            )}

            {/* Desktop FAB */}
            <button
                onClick={() => setIsAddModalOpen(true)}
                className="hidden md:flex fixed bottom-8 right-8 items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all"
            >
                <Plus size={20} />
                <span className="font-medium">Add New</span>
            </button>

            {/* Mobile FAB */}
            <button
                onClick={() => setIsAddModalOpen(true)}
                className="md:hidden fixed bottom-6 right-6 p-4 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all z-50"
                style={{ touchAction: 'manipulation' }}
            >
                <Plus size={24} />
            </button>

            {/* Add Modal */}
            {isAddModalOpen && (
                <AddItemModal onClose={() => {
                    setIsAddModalOpen(false);
                    fetchItems();
                }} />
            )}

            {/* Edit Modal */}
            {editingItem && (
                <EditItemModal
                    item={editingItem}
                    onClose={() => {
                        setEditingItem(null);
                        fetchItems();
                    }}
                />
            )}

            {/* Reminder Modal */}
            {reminderItem && (
                <ReminderModal
                    item={reminderItem}
                    onClose={() => setReminderItem(null)}
                />
            )}
        </div>
    );
}
