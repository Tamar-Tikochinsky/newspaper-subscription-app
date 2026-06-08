import React, { useEffect, useState } from 'react';
import type { PaymentMethod } from '../types/models';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaCreditCard, FaHome, FaNewspaper, FaShieldAlt, FaSignOutAlt, FaUser } from 'react-icons/fa';

export const DashboardPage: React.FC = () => {
  const { user, logout, paymentMethod, updatePaymentMethod, updateUser } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [payments, setPayments] = useState<any[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileUpdated, setProfileUpdated] = useState(false);
  const [profileForm, setProfileForm] = useState({
    phone: user?.phone || '',
    address: {
      city: (user?.address as any)?.city || '',
      street: (user?.address as any)?.street || '',
      houseNumber: (user?.address as any)?.houseNumber || '',
      zipCode: (user?.address as any)?.zipCode || '',
    },
  });
  const [cardForm, setCardForm] = useState<PaymentMethod>({
    cardNumber: paymentMethod?.cardNumber || '',
    cardName: paymentMethod?.cardName || user?.fullName || '',
    expiryDate: paymentMethod?.expiryDate || '',
    cvv: paymentMethod?.cvv || '',
  });
  const [cardSaved, setCardSaved] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleProfileFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setProfileForm((prev) => ({
        ...prev,
        address: { ...prev.address, [field]: value }
      }));
    } else {
      setProfileForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await updateUser({
        phone: profileForm.phone,
        address: profileForm.address,
      });
      setProfileUpdated(true);
      setEditingProfile(false);
      setTimeout(() => setProfileUpdated(false), 2500);
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };

  useEffect(() => {
    if (paymentMethod) {
      setCardForm({
        cardNumber: paymentMethod.cardNumber,
        cardName: paymentMethod.cardName,
        expiryDate: paymentMethod.expiryDate,
        cvv: paymentMethod.cvv || '',
      });
    } else {
      setCardForm((prev) => ({
        ...prev,
        cardName: user?.fullName || '',
      }));
    }
  }, [paymentMethod, user?.fullName]);

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCardForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveCard = async () => {
    setCardSaved(false);
    await updatePaymentMethod(cardForm);
    setCardSaved(true);
    setTimeout(() => setCardSaved(false), 2500);
  };

  // load payments when billing tab is activated
  React.useEffect(() => {
    const load = async () => {
      if (activeTab !== 'billing') return;
      setLoadingPayments(true);
      try {
        const data = await (await import('../services/api')).paymentApi.getMyPayments();
        setPayments(data);
      } catch (err) {
        console.error('failed to load payments', err);
      } finally {
        setLoadingPayments(false);
      }
    };
    load();
  }, [activeTab]);

  return (
    <div dir="rtl" className="min-h-screen bg-[linear-gradient(135deg,#f5f3ff_0%,#eff6ff_45%,#f8fafc_100%)] text-slate-800">
      <nav className="sticky top-0 z-20 border-b border-white/70 bg-white/80 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-200"><FaNewspaper /></div>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-purple-500">Dashboard</p>
              <h1 className="text-xl font-black text-slate-900">Plus Minus</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700"
            >
              <span className="inline-flex items-center gap-1"><FaHome /> דף הבית</span>
            </button>
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-purple-200 hover:bg-purple-50"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-white"><FaUser /></span>
                <span>{user?.fullName}</span>
              </button>
              {showMenu && (
                <div className="absolute left-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                  <button
                    onClick={handleLogout}
                    className="w-full rounded-xl px-4 py-2 text-right text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <span className="inline-flex items-center gap-2"><FaSignOutAlt /> התנתק</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="border-b border-white/60 bg-white/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl gap-2 px-4 py-4 sm:px-6 lg:px-8">
          {['profile', 'subscription', 'billing'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-200'
                  : 'bg-white text-slate-600 hover:bg-purple-50 hover:text-purple-700'
              }`}
            >
              {tab === 'profile' && <span className="inline-flex items-center gap-1"><FaUser /> פרופיל</span>}
              {tab === 'subscription' && <span className="inline-flex items-center gap-1"><FaNewspaper /> המנוי שלי</span>}
              {tab === 'billing' && <span className="inline-flex items-center gap-1"><FaCreditCard /> תשלומים</span>}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-3xl border border-white/80 bg-white/90 p-8 shadow-xl shadow-purple-100 backdrop-blur-xl">
              <div className="mb-8 flex items-start justify-between gap-4 rounded-3xl bg-gradient-to-r from-purple-700 via-violet-700 to-blue-700 p-6 text-white shadow-lg shadow-purple-200">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-purple-100">פרופיל אישי</p>
                  <h2 className="mt-2 text-2xl font-black">שלום, {user?.fullName}</h2>
                  <p className="mt-1 text-sm text-purple-100">כאן תוכל לעקוב אחרי המנוי, התשלום והפרטים האישיים.</p>
                </div>
                <div className="rounded-2xl bg-white/15 px-4 py-3 text-right text-sm backdrop-blur-md">
                  <p className="text-purple-100">סטטוס</p>
                  <p className="text-xl font-black text-white">פעיל</p>
                </div>
              </div>
                
                {profileUpdated && (
                  <div className="mb-4 p-4 bg-green-100 text-green-700 rounded-lg">
                    ✅ הפרטים עודכנו בהצלחה
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">שם</label>
                    <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-700">
                      {user?.fullName}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">דוא"ל</label>
                    <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-700">
                      {user?.email}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">טלפון</label>
                    {editingProfile ? (
                      <input
                        type="text"
                        name="phone"
                        value={profileForm.phone}
                        onChange={handleProfileFormChange}
                        placeholder="05X-XXX-XXXX"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                    ) : (
                      <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-700">
                        {user?.phone || 'לא צוין'}
                      </div>
                    )}
                  </div>

                  {editingProfile && (
                    <div className="pt-4 border-t">
                      <h3 className="text-lg font-bold text-gray-800 mb-3">🏠 כתובת</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">עיר</label>
                          <input
                            type="text"
                            name="address.city"
                            value={profileForm.address.city}
                            onChange={handleProfileFormChange}
                            placeholder="ירושלים"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">רחוב</label>
                          <input
                            type="text"
                            name="address.street"
                            value={profileForm.address.street}
                            onChange={handleProfileFormChange}
                            placeholder="רחוב הזקן"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">מספר בית</label>
                          <input
                            type="text"
                            name="address.houseNumber"
                            value={profileForm.address.houseNumber}
                            onChange={handleProfileFormChange}
                            placeholder="15"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">מיקוד</label>
                          <input
                            type="text"
                            name="address.zipCode"
                            value={profileForm.address.zipCode}
                            onChange={handleProfileFormChange}
                            placeholder="91000"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {!editingProfile ? (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">כתובת</label>
                        <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-700">
                          {user?.address && typeof user.address === 'object' ? (
                            <>
                              {(user.address as any).street} {(user.address as any).houseNumber}, {(user.address as any).city} {(user.address as any).zipCode}
                            </>
                          ) : 'לא צוינה'}
                        </div>
                      </div>
                      <button 
                        onClick={() => setEditingProfile(true)}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200">
                        ✏️ עדכן פרטים
                      </button>
                    </>
                  ) : (
                    <div className="space-y-2 flex gap-2">
                      <button 
                        onClick={handleUpdateProfile}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200">
                        ✅ שמור
                      </button>
                      <button 
                        onClick={() => setEditingProfile(false)}
                        className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition duration-200">
                        ❌ ביטול
                      </button>
                    </div>
                  )}
                </div>
              </div>
            <div className="space-y-6">
              <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-xl shadow-purple-100 backdrop-blur-xl">
                <h3 className="text-xl font-black text-slate-900">📊 מצב החשבון</h3>
                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                    <p className="text-sm text-emerald-700">סטטוס</p>
                    <p className="text-xl font-black text-emerald-600">✅ פעיל</p>
                  </div>
                  <div className="rounded-2xl border border-violet-100 bg-violet-50 p-4">
                    <p className="text-sm text-violet-700">חברות</p>
                    <p className="text-xl font-black text-violet-700"><span className="inline-flex items-center gap-1"><FaShieldAlt /> עמיד</span></p>
                  </div>
                  <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                    <p className="text-sm text-blue-700">תשלום הבא</p>
                    <p className="text-xl font-black text-blue-700">₪79 לחודש</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Subscription Tab */}
        {activeTab === 'subscription' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-white/80 bg-white/90 p-8 shadow-xl shadow-purple-100 backdrop-blur-xl">
              <h2 className="text-2xl font-black text-slate-900">📰 המנויים שלי</h2>
              <div className="space-y-4">
                <div className="rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-50 via-violet-50 to-blue-50 p-6 shadow-inner shadow-purple-100">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">פרימיום</h3>
                      <p className="text-sm text-gray-600">כל המאמרים + ללא פרסומות</p>
                    </div>
                    <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold">
                      פעיל
                    </div>
                  </div>
                  <div className="space-y-3 text-sm text-gray-700 mb-4">
                    <p>💰 ₪79 לחודש</p>
                    {user?.subscriptionStart && (
                      <p>
                        📅 התחלת מנוי: {new Date(user.subscriptionStart).toLocaleDateString('he-IL')}
                      </p>
                    )}
                    {user?.subscriptionEnd && (
                      <p>
                        📅 תאריך סיום: {new Date(user.subscriptionEnd).toLocaleDateString('he-IL')}
                      </p>
                    )}
                    {!user?.subscriptionStart && (
                      <p>📅 אין מנוי פעיל</p>
                    )}
                  </div>
                  <button className="w-full text-red-600 hover:bg-red-50 py-2 px-4 rounded-lg transition border border-red-300">
                    ❌ ביטול מנוי
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/80 bg-white/90 p-8 shadow-xl shadow-purple-100 backdrop-blur-xl">
              <h3 className="text-xl font-black text-slate-900">📚 תכנים זמינים</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-gray-700">
                  <span className="text-purple-600">✓</span> גישה מלאה לכל המאמרים
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <span className="text-purple-600">✓</span> ללא פרסומות
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <span className="text-purple-600">✓</span> התראות בזמן אמת
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <span className="text-purple-600">✓</span> ארכיון חדשות מלא
                </li>
                <li className="flex items-center gap-2 text-gray-700">
                  <span className="text-purple-600">✓</span> תמיכה עדיפות
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Billing Tab */}
        {activeTab === 'billing' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-3xl border border-white/80 bg-white/90 p-8 shadow-xl shadow-purple-100 backdrop-blur-xl">
              <h2 className="text-2xl font-black text-slate-900">💳 פרטי התשלום</h2>
                
                <div className="mb-8 rounded-3xl bg-gradient-to-r from-purple-700 via-violet-700 to-blue-700 p-8 text-white shadow-xl shadow-purple-200">
                  <p className="text-sm opacity-75 mb-2">מספר כרטיס</p>
                  <p className="text-2xl font-bold mb-8">
                    {cardForm.cardNumber
                      ? `•••• •••• •••• ${cardForm.cardNumber.replace(/\s/g, '').slice(-4)}`
                      : 'אין פרטי אשראי שמורים'}
                  </p>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs opacity-75 mb-1">בעל הכרטיס</p>
                      <p className="font-semibold">{cardForm.cardName || user?.fullName || 'לא צויין'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs opacity-75 mb-1">תוקף</p>
                      <p className="font-semibold">{cardForm.expiryDate || '--/--'}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">עדכן כרטיס אשראי</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">מספר כרטיס</label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={cardForm.cardNumber}
                        onChange={handleCardChange}
                        placeholder="1234 5678 9012 3456"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">שם על הכרטיס</label>
                      <input
                        type="text"
                        name="cardName"
                        value={cardForm.cardName}
                        onChange={handleCardChange}
                        placeholder="שם בעל הכרטיס"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">תוקף</label>
                        <input
                          type="text"
                          name="expiryDate"
                          value={cardForm.expiryDate}
                          onChange={handleCardChange}
                          placeholder="MM/YY"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                        <input
                          type="text"
                          name="cvv"
                          value={cardForm.cvv}
                          onChange={handleCardChange}
                          placeholder="123"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                      </div>
                    </div>
                    <button
                      onClick={handleSaveCard}
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
                    >
                      💾 שמור כרטיס
                    </button>
                    {cardSaved && (
                      <p className="mt-3 text-sm text-green-700">פרטי האשראי נשמרו בהצלחה</p>
                    )}
                  </div>
                </div>
              </div>

            {/* Payment Summary */}
            <div>
              <div className="rounded-3xl border border-white/80 bg-white/90 p-8 shadow-xl shadow-purple-100 backdrop-blur-xl">
                <h3 className="text-xl font-black text-slate-900">📊 סיכום תשלומים</h3>
                {loadingPayments ? (
                  <p>טוען...</p>
                ) : payments.length === 0 ? (
                  <p className="text-gray-600">אין תשלומים להצגה עדיין</p>
                ) : (
                  <ul className="space-y-4 mb-6">
                    {payments.map((p) => (
                      <li key={p._id} className="flex justify-between">
                        <span>{new Date(p.createdAt).toLocaleDateString('he-IL')}</span>
                        <span className="font-semibold">₪{p.amount.toFixed(2)}</span>
                        <span className="text-sm text-gray-500 capitalize">{p.status}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {payments.length > 0 && (
                  <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200">
                    🧾 הדפס חשבונית
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
