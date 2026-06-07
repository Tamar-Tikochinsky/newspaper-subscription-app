import React, { useEffect, useState } from 'react';
import type { PaymentMethod } from '../types/models';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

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
    <div dir="rtl" className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-purple-700">Plus Minus</h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="text-gray-700 hover:text-purple-600 font-medium transition text-sm"
              >
                דף הבית
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm"
                >
                  <span>👤</span>
                  <span>{user?.fullName}</span>
                </button>
                {showMenu && (
                  <div className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-10">
                    <button
                      onClick={handleLogout}
                      className="w-full text-right px-4 py-2 hover:bg-gray-100 text-red-600 border-t rounded-lg text-sm"
                    >
                      🚪 התנתק
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Tabs */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-4 px-2 font-medium border-b-2 transition text-sm ${
                activeTab === 'profile'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              👤 פרופיל
            </button>
            <button
              onClick={() => setActiveTab('subscription')}
              className={`py-4 px-2 font-medium border-b-2 transition text-sm ${
                activeTab === 'subscription'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              📰 המנוי שלי
            </button>
            <button
              onClick={() => setActiveTab('billing')}
              className={`py-4 px-2 font-medium border-b-2 transition text-sm ${
                activeTab === 'billing'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              💳 תשלומים
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Card */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 פרטי החשבון</h2>
                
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
            </div>
            {/* Account Status */}
            <div>
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h3 className="text-lg font-bold text-gray-800 mb-4">📊 מצב החשבון</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm text-gray-600 mb-1">סטטוס</p>
                    <p className="text-lg font-bold text-green-600">✅ פעיל</p>
                  </div>
                  <div className="p-4 bg-cyan-50 rounded-lg border border-cyan-200">
                    <p className="text-sm text-gray-600 mb-1">חברות</p>
                    <p className="text-lg font-bold text-purple-600">🔒 עמיד</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Subscription Tab */}
        {activeTab === 'subscription' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">📰 המנויים שלי</h2>
              <div className="space-y-4">
                <div className="border-2 border-purple-500 rounded-lg p-6 bg-purple-50">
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

            <div className="bg-white rounded-lg shadow-lg p-8">
              <h3 className="text-lg font-bold text-gray-800 mb-4">📚 תכנים זמינים</h3>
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">💳 פרטי התשלום</h2>
                
                <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-8 text-white mb-8">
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
            </div>

            {/* Payment Summary */}
            <div>
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h3 className="text-lg font-bold text-gray-800 mb-4">📊 סיכום תשלומים</h3>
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
