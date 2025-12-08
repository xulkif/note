import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { X, Calendar, Clock, Bell } from 'lucide-react';

export default function ReminderModal({ item, onClose }) {
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!date || !time) throw new Error('Please select both date and time');

            const reminderDate = new Date(`${date}T${time}:00`);

            // Create two reminders: one for Email, one for SMS
            const reminders = [
                {
                    item_id: item.id,
                    method: 'email',
                    date_run: reminderDate.toISOString(),
                    active: true
                },
                {
                    item_id: item.id,
                    method: 'sms',
                    date_run: reminderDate.toISOString(),
                    active: true
                }
            ];

            const { error } = await supabase.from('reminders').insert(reminders);

            if (error) throw error;
            alert('Reminders set successfully!');
            onClose();
        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-purple-600">Set Reminder</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        For: <span className="font-medium text-gray-900 dark:text-gray-100">{item.title || 'Untitled Item'}</span>
                    </p>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                                <input
                                    type="date"
                                    value={date}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="input-field pl-10"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Time</label>
                            <div className="relative">
                                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                                <input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="input-field pl-10"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-r from-primary-500 to-purple-600 hover:from-primary-600 hover:to-purple-700 text-white rounded-lg font-medium shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            <Bell size={18} />
                            {loading ? 'Scheduling...' : 'Set Reminder'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
