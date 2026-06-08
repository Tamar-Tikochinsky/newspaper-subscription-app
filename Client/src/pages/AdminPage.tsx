import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User } from '../types/models';
import { FaHome, FaUserShield, FaUsers, FaEnvelope, FaPlus, FaMoneyBillWave, FaChartBar } from 'react-icons/fa';

interface AdminUser extends User {
  status: 'active' | 'inactive';
  joinDate: string;
  subscriptionStart?: Date;
  subscriptionEnd?: Date;
  phone?: string;
  address?: any;
  subscriptionType?: 'home' | 'email';
}

interface PaymentRecord {
  _id: string;
  user: { _id: string; fullName: string; email: string };
  amount: number;
  status: 'pending' | 'success' | 'failed';
  billingType: 'immediate' | 'deferred';
  createdAt: string;
}

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPayments, setShowPayments] = useState(false);

  // Export modals
  const [showExportDetailsModal, setShowExportDetailsModal] = useState(false);
  const [showExportEmailsModal, setShowExportEmailsModal] = useState(false);

  // load users from API on mount
  useEffect(() => {
    const load = async () => {
      try {
        const all = await (await import('../services/api')).userApi.getAll();
        // map backend user shape to AdminUser
        const mapped: AdminUser[] = all.map((u: any) => ({
          _id: u._id || u.id || '',
          fullName: u.fullName,
          email: u.email,
          isAdmin: u.isAdmin,
          phone: u.phone,
          address: u.address,
          subscriptionType: u.subscriptionType || 'email',
          status: u.subscriptionEnd && new Date(u.subscriptionEnd) > new Date() ? 'active' : 'inactive',
          joinDate: u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : '',
          subscriptionStart: u.subscriptionStart as any,
          subscriptionEnd: u.subscriptionEnd as any,
        }));
        setUsers(mapped);
      } catch (err) {
        console.error('failed to load users', err);
      }
    };
    load();
  }, []);

  // load payments when showing payment history
  useEffect(() => {
    if (showPayments) {
      const loadPayments = async () => {
        try {
          const allPayments = await (await import('../services/api')).paymentApi.getAllPayments();
          setPayments(allPayments);
        } catch (err) {
          console.error('failed to load payments', err);
        }
      };
      loadPayments();
    }
  }, [showPayments]);

  // Filter users by search query
  const filteredUsers = users.filter(user => {
    const query = searchQuery.toLowerCase();
    return (
      user.fullName.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    );
  });

  // Export user details (name, email, phone, address) to CSV
  const exportUserDetailsToCSV = (filterType?: 'home' | 'email' | 'all') => {
    let filteredUsers = users;
    if (filterType && filterType !== 'all') {
      filteredUsers = users.filter(u => u.subscriptionType === filterType);
    }
    const headers = ['שם', 'דוא"ל', 'טלפון', 'עיר', 'רחוב', 'מספר בית', 'מיקוד'];
    const rows = filteredUsers.map(u => [
      u.fullName,
      u.email,
      u.phone || '-',
      u.address?.city || '-',
      u.address?.street || '-',
      u.address?.houseNumber || '-',
      u.address?.zipCode || '-',
    ]);
    
    const csvContent = `data:text/csv;charset=utf-8,${headers.join(',')}\n${rows.map(r => r.map(cell => `"${cell}"`).join(',')).join('\n')}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `user_details_${filterType || 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export emails to CSV
  const exportEmailsToCSV = (filterType?: 'home' | 'email' | 'all') => {
    let filteredUsers = users;
    if (filterType && filterType !== 'all') {
      filteredUsers = users.filter(u => u.subscriptionType === filterType);
    }
    const emails = filteredUsers.map(u => u.email).join(',');
    const csvContent = `data:text/csv;charset=utf-8,${emails}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `emails_${filterType || 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export payments to CSV
  const exportPaymentsToCSV = () => {
    const headers = ['תאריך', 'משתמש', 'דוא"ל', 'סכום', 'סטטוס', 'סוג חיוב'];
    const rows = payments.map(p => [
      new Date(p.createdAt).toLocaleDateString('he-IL'),
      p.user?.fullName || 'לא ידוע',
      p.user?.email || 'לא ידוע',
      p.amount,
      p.status === 'success' ? 'הצליח' : p.status === 'failed' ? 'נכשל' : 'ממתין',
      p.billingType === 'immediate' ? 'מיידי' : 'דחוי',
    ]);
    
    const csvContent = `data:text/csv;charset=utf-8,${headers.join(',')}\n${rows.map(r => r.join(',')).join('\n')}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'payments_history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [showAddUser, setShowAddUser] = useState(false);
  const [showChargeModal, setShowChargeModal] = useState(false);
  const [chargeAmount, setChargeAmount] = useState('');
  const [newUser, setNewUser] = useState({ fullName: '', email: '', password: '' });

  const handleAddUser = () => {
    if (newUser.fullName && newUser.email && newUser.password) {
      setUsers([
        ...users,
        {
          _id: Date.now().toString(),
          fullName: newUser.fullName,
          email: newUser.email,
          isAdmin: false,
          status: 'active',
          joinDate: new Date().toISOString().split('T')[0],
        },
      ]);
      setNewUser({ fullName: '', email: '', password: '' });
      setShowAddUser(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm('האם אתה בטוח שברצונך למחוק משתמש זה?')) {
      try {
        await (await import('../services/api')).userApi.delete(id);
        setUsers(users.filter(u => u._id !== id));
      } catch (err) {
        console.error('delete failed', err);
      }
    }
  };

  const handleCancelSubscription = async (_id: string) => {
    if (confirm('האם אתה רוצה לבטל את המנוי של משתמש זה?')) {
      alert('בשרת זה הפונקציה לביטול מנוי אינה נתמכת דרך ה-API הנוכחי.');
    }
  };

  const handleChargeAll = () => {
    if (chargeAmount) {
      alert(`גוביה של ₪${chargeAmount} בוצעה לכל ${users.filter(u => u.status === 'active').length} משתמשים פעילים`);
      setShowChargeModal(false);
      setChargeAmount('');
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[linear-gradient(135deg,#f5f3ff_0%,#eff6ff_45%,#f8fafc_100%)] text-slate-800">
      <nav className="sticky top-0 z-20 border-b border-white/70 bg-white/80 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-200"><FaUserShield /></div>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-purple-500">Admin Panel</p>
              <h1 className="text-xl font-black text-slate-900">פנל מנהל</h1>
            </div>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700"
          >
            <span className="inline-flex items-center gap-1"><FaHome /> חזור לאזור האישי</span>
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="mb-8 rounded-3xl border border-white/80 bg-white/90 p-8 shadow-xl shadow-purple-100 backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-purple-500">לוח ניהול</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">ניהול משתמשים, חיובים ונתונים</h2>
              <p className="mt-2 text-sm text-slate-600">הדף מעוצב באותו קונספט כמו אזור האישי — נקי, מודרני ומסודר.</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 text-white shadow-lg shadow-purple-200">
              <p className="text-xs uppercase tracking-[0.35em] text-purple-100">סטטוס</p>
              <p className="text-xl font-black">מנהל פעיל</p>
            </div>
          </div>
        </section>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {[
            { label: 'הוסף משתמש', icon: <FaPlus />, onClick: () => setShowAddUser(true), tone: 'from-blue-600 to-cyan-600' },
            { label: 'גבה סכום', icon: <FaMoneyBillWave />, onClick: () => setShowChargeModal(true), tone: 'from-emerald-500 to-green-600' },
            { label: 'חיובים', icon: <FaChartBar />, onClick: () => setShowPayments(!showPayments), tone: 'from-amber-500 to-orange-600' },
            { label: 'מיילים', icon: <FaEnvelope />, onClick: () => setShowExportEmailsModal(true), tone: 'from-violet-600 to-purple-700' },
            { label: 'פרטים', icon: <FaUsers />, onClick: () => setShowExportDetailsModal(true), tone: 'from-indigo-600 to-blue-700' },
          ].map((btn) => (
            <button
              key={btn.label}
              onClick={btn.onClick}
              className={`flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r ${btn.tone} px-4 py-3 text-sm font-bold text-white shadow-lg shadow-purple-100 transition hover:scale-[1.02]`}
            >
              <span>{btn.icon}</span>
              <span>{btn.label}</span>
            </button>
          ))}
        </div>

        <section className="mb-8 rounded-3xl border border-white/80 bg-white/90 p-6 shadow-xl shadow-purple-100 backdrop-blur-xl">
          <input
            type="text"
            placeholder='חפש משתמשים לפי שם או דוא"ל...'
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right text-slate-700 outline-none transition focus:border-purple-300 focus:bg-white focus:ring-2 focus:ring-purple-100"
          />
        </section>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="rounded-3xl border border-purple-100 bg-gradient-to-br from-purple-50 to-violet-50 p-6 shadow-xl shadow-purple-100">
            <p className="text-sm text-purple-700">משתמשים פעילים</p>
            <p className="mt-2 text-4xl font-black text-purple-800">{users.filter(u => u.status === 'active').length}</p>
          </article>
          <article className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-6 shadow-xl shadow-blue-100">
            <p className="text-sm text-blue-700">סך המשתמשים</p>
            <p className="mt-2 text-4xl font-black text-blue-800">{users.length}</p>
          </article>
          <article className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-green-50 p-6 shadow-xl shadow-green-100">
            <p className="text-sm text-emerald-700">תוצאות חיפוש</p>
            <p className="mt-2 text-4xl font-black text-emerald-800">{filteredUsers.length}</p>
          </article>
        </div>

        <section className="mb-8 overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-xl shadow-purple-100 backdrop-blur-xl">
          <div className="bg-gradient-to-r from-purple-700 via-violet-700 to-blue-700 px-6 py-4">
            <h2 className="text-lg font-black text-white">👥 רשימת משתמשים</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-6 py-3 text-right text-sm font-semibold">שם</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">דוא"ל</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">הצטרפות</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">סטטוס</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">התחלה</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">סיום</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">פעולות</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user._id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm text-slate-900">{user.fullName}</td>
                    <td className="px-6 py-4 text-sm text-slate-900">{user.email}</td>
                    <td className="px-6 py-4 text-sm text-slate-900">{user.joinDate}</td>
                    <td className="px-6 py-4"><span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">{user.status === 'active' ? '✅ פעיל' : '❌ לא פעיל'}</span></td>
                    <td className="px-6 py-4 text-sm text-slate-900">{user.subscriptionStart ? new Date(user.subscriptionStart).toLocaleDateString('he-IL') : '-'}</td>
                    <td className="px-6 py-4 text-sm text-slate-900">{user.subscriptionEnd ? new Date(user.subscriptionEnd).toLocaleDateString('he-IL') : '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex flex-wrap gap-2">
                        <button className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-700 hover:bg-blue-100">✏️ עריכה</button>
                        {user.status === 'active' && <button onClick={() => handleCancelSubscription(user._id!)} className="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700 hover:bg-amber-100">❌ בטל מנוי</button>}
                        <button onClick={() => handleDeleteUser(user._id!)} className="rounded-full bg-rose-50 px-3 py-1 font-semibold text-rose-700 hover:bg-rose-100">🗑️ מחיקה</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredUsers.length === 0 && <div className="p-8 text-center text-slate-500">לא נמצאו משתמשים התואמים לחיפוש</div>}
        </section>

        {showPayments && (
          <section className="mb-8 overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-xl shadow-purple-100 backdrop-blur-xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-orange-500 to-rose-500 px-6 py-4 text-white">
              <h2 className="text-lg font-black">📊 היסטוריית חיובים</h2>
              <button onClick={exportPaymentsToCSV} className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/25">📥 ייצא ל-CSV</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-6 py-3 text-right text-sm font-semibold">תאריך</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">משתמש</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">דוא"ל</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">סכום</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">סטטוס</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold">סוג חיוב</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(payment => (
                    <tr key={payment._id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm text-slate-900">{new Date(payment.createdAt).toLocaleDateString('he-IL')}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{payment.user?.fullName || 'לא ידוע'}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{payment.user?.email || 'לא ידוע'}</td>
                      <td className="px-6 py-4 text-sm font-bold text-emerald-600">₪{payment.amount}</td>
                      <td className="px-6 py-4"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${payment.status === 'success' ? 'bg-emerald-100 text-emerald-700' : payment.status === 'failed' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>{payment.status === 'success' ? '✅ הצליח' : payment.status === 'failed' ? '❌ נכשל' : '⏳ ממתין'}</span></td>
                      <td className="px-6 py-4 text-sm text-slate-900">{payment.billingType === 'immediate' ? 'מיידי' : 'דחוי'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {payments.length === 0 && <div className="p-8 text-center text-slate-500">אין נתוני חיובים</div>}
          </section>
        )}

        {showChargeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
              <h2 className="mb-6 text-2xl font-black text-slate-900">💰 גביה מכל המנויים</h2>
              <label className="mb-2 block text-sm font-semibold text-slate-700">סכום לגביה (₪)</label>
              <input type="number" value={chargeAmount} onChange={e => setChargeAmount(e.target.value)} placeholder="הזן סכום" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right text-slate-700 outline-none transition focus:border-purple-300 focus:bg-white focus:ring-2 focus:ring-purple-100" />
              <div className="mt-6 flex gap-3">
                <button onClick={handleChargeAll} className="flex-1 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-green-100 transition hover:scale-[1.01]">✅ בצע גביה</button>
                <button onClick={() => { setShowChargeModal(false); setChargeAmount(''); }} className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">ביטול</button>
              </div>
            </div>
          </div>
        )}

        {showAddUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
              <h2 className="mb-6 text-2xl font-black text-slate-900">➕ הוסף משתמש חדש</h2>
              <div className="space-y-4">
                <div><label className="mb-2 block text-sm font-semibold text-slate-700">שם</label><input type="text" value={newUser.fullName} onChange={e => setNewUser({ ...newUser, fullName: e.target.value })} placeholder="הזן שם משתמש" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right text-slate-700 outline-none transition focus:border-purple-300 focus:bg-white focus:ring-2 focus:ring-purple-100" /></div>
                <div><label className="mb-2 block text-sm font-semibold text-slate-700">דוא"ל</label><input type="email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} placeholder="user@example.com" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right text-slate-700 outline-none transition focus:border-purple-300 focus:bg-white focus:ring-2 focus:ring-purple-100" /></div>
                <div><label className="mb-2 block text-sm font-semibold text-slate-700">סיסמא ראשונית</label><input type="password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} placeholder="הזן סיסמא" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right text-slate-700 outline-none transition focus:border-purple-300 focus:bg-white focus:ring-2 focus:ring-purple-100" /></div>
              </div>
              <div className="mt-6 flex gap-3">
                <button onClick={handleAddUser} className="flex-1 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:scale-[1.01]">✅ הוסף</button>
                <button onClick={() => setShowAddUser(false)} className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">ביטול</button>
              </div>
            </div>
          </div>
        )}

        {showExportEmailsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
              <h2 className="mb-2 text-2xl font-black text-slate-900">📧 ייצא כתובות מייל</h2>
              <p className="mb-6 text-sm text-slate-600">בחר סוג מנוי לייצוא:</p>
              <div className="space-y-3">
                <button onClick={() => { exportEmailsToCSV('home'); setShowExportEmailsModal(false); }} className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:scale-[1.01]">🏠 משלוח לבית</button>
                <button onClick={() => { exportEmailsToCSV('email'); setShowExportEmailsModal(false); }} className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-green-100 transition hover:scale-[1.01]">📧 משלוח למייל</button>
                <button onClick={() => { exportEmailsToCSV('all'); setShowExportEmailsModal(false); }} className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-purple-700 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-purple-100 transition hover:scale-[1.01]">📊 הכל</button>
                <button onClick={() => setShowExportEmailsModal(false)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">ביטול</button>
              </div>
            </div>
          </div>
        )}

        {showExportDetailsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
              <h2 className="mb-2 text-2xl font-black text-slate-900">👥 ייצא פרטי משתמשים</h2>
              <p className="mb-6 text-sm text-slate-600">בחר סוג מנוי לייצוא:</p>
              <div className="space-y-3">
                <button onClick={() => { exportUserDetailsToCSV('home'); setShowExportDetailsModal(false); }} className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:scale-[1.01]">🏠 משלוח לבית</button>
                <button onClick={() => { exportUserDetailsToCSV('email'); setShowExportDetailsModal(false); }} className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-green-100 transition hover:scale-[1.01]">📧 משלוח למייל</button>
                <button onClick={() => { exportUserDetailsToCSV('all'); setShowExportDetailsModal(false); }} className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-purple-700 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-purple-100 transition hover:scale-[1.01]">📊 הכל</button>
                <button onClick={() => setShowExportDetailsModal(false)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">ביטול</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
