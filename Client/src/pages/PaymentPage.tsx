import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { paymentApi } from '../services/api';

export const PaymentPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: user?.fullName || '',
    expiryDate: '',
    cvv: '',
    plan: 'premium',
    phone: '',
    address: {
      city: '',
      street: '',
      houseNumber: '',
      zipCode: '',
    },
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const planPrices: Record<string, { name: string; price: number; features: string[] }> = {
    basic: { name: 'בסיסי', price: 29, features: ['גישה לחדשות יומיות', '5 מאמרים בחודש'] },
    premium: { name: 'פרימיום', price: 79, features: ['גישה מלאה לכל המאמרים', 'ללא פרסומות', 'התראות בזמן אמת'] },
    vip: { name: 'VIP', price: 149, features: ['כל המאמרים + ארכיון מלא', 'ללא פרסומות', 'גישה מוקדמת'] },
  };

  const selectedPlan = planPrices[formData.plan];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target as HTMLInputElement;
    
    // Handle address fields
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        address: { ...prev.address, [field]: value }
      }));
      return;
    }

    let v = value;
    if (name === 'cardNumber') {
      v = value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})/g, '$1 ').trim();
    }
    if (name === 'expiryDate') {
      v = value.replace(/\D/g, '').slice(0, 4);
      if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
    }
    if (name === 'cvv') v = value.replace(/\D/g, '').slice(0, 3);

    setFormData((prev) => ({ ...prev, [name]: v }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // basic validation
    const digits = formData.cardNumber.replace(/\s/g, '');
    if (digits.length !== 16) return setError('מספר כרטיס צריך להכיל 16 ספרות');
    if (!formData.expiryDate.includes('/')) return setError('פורמט תוקף צריך להיות MM/YY');
    if (formData.cvv.length !== 3) return setError('CVV צריך להכיל 3 ספרות');

    // Validate address and phone for premium plan
    if (formData.plan === 'premium') {
      if (!formData.phone) return setError('יש להזין מספר טלפון עבור מנוי פרימיום');
      if (!formData.address.city) return setError('יש להזין עיר בכתובת');
      if (!formData.address.street) return setError('יש להזין רחוב בכתובת');
      if (!formData.address.houseNumber) return setError('יש להזין מספר בית בכתובת');
      if (!formData.address.zipCode) return setError('יש להזין מיקוד בכתובת');
    }

    setLoading(true);
    try {
      // record a simple payment on the server so it can be shown in the dashboard
      await paymentApi.createSimple(formData.plan, selectedPlan.price, {
        phone: formData.phone,
        address: formData.address,
      });
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2500);
    } catch (err: any) {
      console.error(err);
      setError('שגיאה בתשלום. נסה שוב');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">עמוד תשלום</h1>
          <button onClick={() => navigate('/dashboard')} className="text-purple-600 hover:text-purple-700 font-medium text-sm">← חזרה לאזור האישי</button>
        </div>

        {success ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-3xl font-bold text-purple-700 mb-2">התשלום בוצע בהצלחה</h2>
            <p className="text-gray-600 mb-1">ברוכים הבאים לתוכנית {selectedPlan.name}</p>
            <p className="text-sm text-gray-500">מועבר לאזור האישי בעוד שניות...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-lg shadow-lg p-8 space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">בחרו תוכנית</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {Object.entries(planPrices).map(([key, plan]) => (
                  <label key={key} className={`block p-4 rounded-lg border-2 cursor-pointer transition ${formData.plan === key ? 'ring-2 ring-purple-500 border-purple-300 bg-purple-50' : 'border-gray-200 hover:border-purple-300'}`}>
                    <input type="radio" name="plan" value={key} checked={formData.plan === key} onChange={(e) => setFormData((p) => ({ ...p, plan: e.target.value }))} className="mb-2" />
                    <div className="font-bold text-gray-900">{plan.name}</div>
                    <div className="text-2xl font-extrabold text-purple-600">₪{plan.price}</div>
                    <div className="text-xs text-gray-600">/חודש</div>
                  </label>
                ))}
              </div>

              <div className="pt-6 border-t">
                <h3 className="text-lg font-bold text-gray-900 mb-4">💳 פרטי כרטיס</h3>
                {error && <div className="text-sm text-red-600 mb-4 bg-red-50 p-3 rounded-lg">{error}</div>}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">שם בעל הכרטיס</label>
                  <input name="cardName" value={formData.cardName} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">מספר כרטיס</label>
                  <input name="cardNumber" value={formData.cardNumber} onChange={handleChange} placeholder="1234 5678 9012 3456" className="w-full px-4 py-2 border border-gray-300 rounded-lg text-lg tracking-wider focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" />
                  <div className="text-xs text-gray-500 mt-1">16 ספרות</div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">תוקף (MM/YY)</label>
                    <input name="expiryDate" value={formData.expiryDate} onChange={handleChange} placeholder="MM/YY" maxLength={5} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                    <input name="cvv" value={formData.cvv} onChange={handleChange} placeholder="123" maxLength={3} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" />
                  </div>
                </div>

                {formData.plan === 'premium' && (
                  <div className="pt-6 border-t">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">🏠 כתובת וטלפון</h3>
                    <p className="text-sm text-gray-600 mb-4">(נדרש למנוי פרימיום)</p>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">טלפון</label>
                      <input 
                        name="phone" 
                        value={formData.phone} 
                        onChange={handleChange} 
                        placeholder="05X-XXX-XXXX"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" 
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">עיר</label>
                        <input 
                          name="address.city" 
                          value={formData.address.city} 
                          onChange={handleChange}
                          placeholder="ירושלים"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" 
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">רחוב</label>
                        <input 
                          name="address.street" 
                          value={formData.address.street} 
                          onChange={handleChange}
                          placeholder="רחוב הזקן"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">מספר בית</label>
                        <input 
                          name="address.houseNumber" 
                          value={formData.address.houseNumber} 
                          onChange={handleChange}
                          placeholder="15"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" 
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">מיקוד</label>
                        <input 
                          name="address.zipCode" 
                          value={formData.address.zipCode} 
                          onChange={handleChange}
                          placeholder="91000"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" 
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-8">
                  <button type="submit" disabled={loading} className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-bold hover:from-purple-700 hover:to-blue-700 transition disabled:opacity-50 text-lg">
                    {loading ? 'מעבד תשלום…' : `💳 שלם ₪${selectedPlan.price}`}
                  </button>
                </div>
              </div>
            </form>

            <aside className="bg-white rounded-lg shadow-lg p-8 h-fit sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">📋 סיכום הזמנה</h3>
              <div className="mb-6 pb-6 border-b">
                <div className="text-sm text-gray-600 mb-1">תוכנית</div>
                <div className="font-bold text-purple-700 text-2xl">{selectedPlan.name}</div>
              </div>
              <ul className="space-y-3 mb-6 text-sm text-gray-700">
                {selectedPlan.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2"><span className="text-purple-600 font-bold">✓</span><span>{f}</span></li>
                ))}
              </ul>
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between text-sm text-gray-600"><span>מחיר חודשי</span><span className="font-semibold">₪{selectedPlan.price}.00</span></div>
                <div className="flex justify-between text-sm text-gray-600"><span>מס</span><span className="font-semibold">₪0.00</span></div>
                <div className="border-t pt-3 flex justify-between font-bold text-purple-700 text-lg"><span>סה"כ</span><span>₪{selectedPlan.price}.00</span></div>
              </div>
              <div className="text-xs text-gray-500 mt-4 text-center">💳 תשלום חודשי חוזר — ניתן לבטל בכל עת</div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
