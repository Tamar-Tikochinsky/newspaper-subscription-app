import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuth();

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-b from-white via-purple-50 to-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-purple-700">Plus Minus</h1>
            <div className="flex gap-3 items-center">
              {!isLoggedIn ? (
                <>
                  <button
                    onClick={() => navigate('/login')}
                    className="px-4 py-2 text-gray-700 hover:text-purple-600 font-medium transition text-sm"
                  >
                    כניסה
                  </button>
                  <button
                    onClick={() => navigate('/signup')}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium text-sm"
                  >
                    הרשמה
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium text-sm"
                  >
                    האזור האישי
                  </button>
                  {user?.isAdmin && (
                    <button
                      onClick={() => navigate('/admin')}
                      className="px-3 py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition text-sm font-medium"
                    >
                      פנל מנהל
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero - two column */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* left mockup */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <div className="w-80 lg:w-96 bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-xl p-6 transform -rotate-2">
              <div className="h-96 bg-gradient-to-b from-purple-600 to-blue-600 rounded-xl p-6 text-white flex flex-col justify-between">
                <div className="text-sm opacity-90">Plus Minus</div>
                <div className="text-sm">כרטיס דוגמה — תצוגה מקדימה של המנויים והתכנים</div>
                <div className="text-xs opacity-80">המחשה בלבד</div>
              </div>
            </div>
          </div>

          {/* right content */}
          <div className="lg:col-span-7">
            <div className="max-w-2xl">
              <span className="inline-block text-sm text-purple-600 font-semibold mb-4">מהדורה מסחרית חדשה</span>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
                שידוכים, בריאות, עתיד... <span className="text-purple-600">הכל במקום אחד.</span>
              </h1>
              <p className="text-gray-600 mb-6">
                פלטפורמת Plus Minus מספקת תוכן מקצועי, מדריכים מעמיקים ועדכוני חדשות שחשובים לכם — כל זאת במקום מרכזי, נגיש ומעודכן.
              </p>

              <div className="flex gap-4 items-center mb-8">
                <button
                  onClick={() => navigate('/signup')}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-lg shadow-md hover:from-purple-700 hover:to-blue-700 transition"
                >
                  הירשמו וקבלו גישה
                </button>
                <button
                  onClick={() => navigate('/pricing')}
                  className="px-5 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                >
                  למחירון ותכניות
                </button>
              </div>

              {/* small feature icons */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-lg p-4 shadow-sm text-center">
                  <div className="text-2xl mb-2">📰</div>
                  <div className="text-sm font-semibold">מאמרים מוסמכים</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm text-center">
                  <div className="text-2xl mb-2">🔒</div>
                  <div className="text-sm font-semibold">בטיחות ופרטיות</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm text-center">
                  <div className="text-2xl mb-2">⭐</div>
                  <div className="text-sm font-semibold">תכנים נבחרים</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-2 text-gray-900">
            בחרו את התוכנית המתאימה לכם
          </h2>
          <p className="text-center text-gray-600 mb-12 text-sm">
            בחרו בין תוכניות מנוי שונות המתאימות לצרכים שלכם
          </p>

          <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            {/* Digital Plan */}
            <div className="bg-white rounded-lg border-2 border-gray-300 p-8 hover:shadow-lg transition">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                תוכנית דיגיטלית
              </h3>
              <p className="text-gray-600 text-sm mb-4">₪29</p>
              <ul className="space-y-3 mb-6 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">✓</span>
                  <span className="text-gray-700">גישה לכל המאמרים</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">✓</span>
                  <span className="text-gray-700">עדכונים יומיים</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">✓</span>
                  <span className="text-gray-700">גישה למאפיינים בסיסיים</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">✓</span>
                  <span className="text-gray-700">תמיכה בדוא"ל</span>
                </li>
              </ul>
              <button
                onClick={() => navigate('/signup')}
                className="w-full px-6 py-2 bg-gray-900 text-white font-bold rounded-lg hover:bg-gray-800 transition text-sm"
              >
                בחרו תוכנית זו
              </button>
            </div>

            {/* Professional Plan */}
            <div className="bg-purple-600 rounded-lg border-2 border-purple-600 p-8 hover:shadow-lg transition text-white">
              <div className="mb-4">
                <span className="inline-block bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-xs font-bold">
                  מומלץ
                </span>
              </div>
              <h3 className="text-xl font-bold mb-2">
                תוכנית מקצועית
              </h3>
              <p className="text-purple-100 text-sm mb-4">₪45</p>
              <ul className="space-y-3 mb-6 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-yellow-300 font-bold">✓</span>
                  <span className="text-purple-100">כל הזכויות של תוכנית דיגיטלית</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-300 font-bold">✓</span>
                  <span className="text-purple-100">מאמרים בעדיפות גבוהה</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-300 font-bold">✓</span>
                  <span className="text-purple-100">ללא מודעות</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-300 font-bold">✓</span>
                  <span className="text-purple-100">סמינרים בלעדיים</span>
                </li>
              </ul>
              <button
                onClick={() => navigate('/signup')}
                className="w-full px-6 py-2 bg-white text-purple-600 font-bold rounded-lg hover:bg-gray-100 transition text-sm"
              >
                בחרו תוכנית זו
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">
            הערכות משפחתיות
          </h2>
          <p className="text-lg text-purple-100 mb-6">
            קבלו הנחות משפחתיות על תוכניות המנוי שלנו. מושלם לשימוש משפחתי עם עד 5 משתמשים.
          </p>
          <button
            onClick={() => navigate('/signup')}
            className="px-8 py-3 bg-white text-purple-600 font-bold rounded-lg hover:bg-gray-100 transition text-lg"
          >
            למידע נוסף
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8 text-sm text-right">
            <div>
              <p className="font-semibold text-gray-300 mb-3">אודות</p>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white transition">על ההחדרה</a></li>
                <li><a href="#" className="hover:text-white transition">צור קשר</a></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-gray-300 mb-3">עמודים</p>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white transition">תנאים</a></li>
                <li><a href="#" className="hover:text-white transition">שנות בזיקה</a></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-gray-300 mb-3">תמיכה</p>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white transition">עזרה</a></li>
                <li><a href="#" className="hover:text-white transition">FAQ</a></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-gray-300 mb-3">צור קשר</p>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white transition">Facebook</a></li>
                <li><a href="#" className="hover:text-white transition">Twitter</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2024 Plus Minus. כל הזכויות שמורות.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
