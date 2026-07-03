// ==================== 1. استيراد خدمات الفايربيز الأساسية للأمان وتسجيل الخروج ====================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// إعدادات الربط الخاصة بمشروعك
const firebaseConfig = {
    apiKey: "AIzaSyBnXa9qbsOVILJfW2vjkVR97HrTTNwG7ek",
    authDomain: "fitfuelhub-84261.firebaseapp.com",
    projectId: "fitfuelhub-84261",
    storageBucket: "fitfuelhub-84261.firebasestorage.app",
    messagingSenderId: "381236168066",
    appId: "1:381236168066:web:926618044d40f272c07b9b",
    measurementId: "G-7X0K6GC1R1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ==================== 2. فحص الأمان: تأكيد تسجيل الدخول ====================
onAuthStateChanged(auth, (user) => {
    if (!user) {
        alert("عفواً، انتهت الجلسة أو لم تقم بتسجيل الدخول!");
        // التوجيه إلى صفحة اللوجن الرئيسية
        window.location.href = "index.html";
    }
});

// ==================== 3. قراءة البيانات المحفوظة محلياً وتشغيل لوحة التحكم ====================
document.addEventListener('DOMContentLoaded', () => {
    const rawData = localStorage.getItem('fitfuel_user_data');
    
    if (!rawData) {
        alert("لم نجد بيانات مسجلة لجسمك، من فضلك املأ الفورم أولاً.");
        window.location.href = "setup.html"; // تعديل: يوجه لصفحة الفورم وليس اللوجن
        return;
    }

    const userData = JSON.parse(rawData);

    // توزيع البيانات على الواجهة
    if(document.getElementById('cal-target')) document.getElementById('cal-target').textContent = userData.calculations.targetCalories;
    if(document.getElementById('protein-target')) document.getElementById('protein-target').textContent = userData.calculations.targetProtein;
    if(document.getElementById('water-target')) document.getElementById('water-target').textContent = userData.calculations.targetWater;
    if(document.getElementById('water-total-needed')) document.getElementById('water-total-needed').textContent = userData.calculations.targetWater;

    // عرض شارة الهدف باللغة العربية
    const goalBadge = document.getElementById('user-current-goal');
    if (goalBadge) {
        if (userData.goal === 'bulk') {
            goalBadge.textContent = "تضخيم وبناء عضلات ⚡";
            goalBadge.style.backgroundColor = "rgba(255, 107, 0, 0.1)";
            goalBadge.style.color = "#ff6b00";
        } else {
            goalBadge.textContent = "تنشيف وحرق دهون 🔥";
            goalBadge.style.backgroundColor = "rgba(0, 191, 255, 0.1)";
            goalBadge.style.color = "#00bfff";
        }
    }

    // 4. تشغيل نظام تعقب المياه التفاعلي
    setupWaterTracker(parseFloat(userData.calculations.waterTarget || userData.calculations.targetWater));
    
    // 5. تفعيل زرار تعديل البيانات (⚙️)
    const btnEditProfile = document.getElementById('btn-edit-profile');
    if (btnEditProfile) {
        btnEditProfile.addEventListener('click', () => {
            // تعديل: يوجه لصفحة الـ setup.html لتعديل البيانات بدون الخروج من الحساب
            window.location.href = "setup.html"; 
        });
    }

    // 6. تفعيل زرار تسجيل الخروج
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', async () => {
            if (confirm("هل تريد تسجيل الخروج فعلاً يا بطل؟")) {
                await signOut(auth);
                localStorage.removeItem('fitfuel_user_data'); // تنظيف الكاش عند الخروج
                window.location.href = "index.html"; // يروح لصفحة اللوجن الأساسية
            }
        });
    }
});

// ==================== 7. دالة منطق تعقب المياه التفاعلي مع حفظ الحالة لايف ====================
function setupWaterTracker(targetWater) {
    const waterWave = document.getElementById('water-wave-fill');
    const waterProgressText = document.getElementById('water-progress-text');
    const waterConsumedSpan = document.getElementById('water-consumed');
    const btnResetWater = document.getElementById('btn-reset-water');
    
    if (!waterWave || !waterProgressText || !waterConsumedSpan || !btnResetWater) return;

    // فحص التاريخ: لو فتح في يوم جديد، نصفر العداد تلقائياً
    const todayStr = new Date().toDateString();
    const savedDate = localStorage.getItem('fitfuel_water_date');
    
    if (savedDate !== todayStr) {
        localStorage.setItem('fitfuel_water_consumed', '0');
        localStorage.setItem('fitfuel_water_date', todayStr);
    }

    // جلب ما تم شربه مخزناً مسبقاً
    let currentConsumed = parseFloat(localStorage.getItem('fitfuel_water_consumed') || '0');

    // دالة لتحديث الأنيميشن والأرقام في الواجهة
    const updateWaterUI = () => {
        waterConsumedSpan.textContent = currentConsumed.toFixed(2);
        
        // حساب النسبة المئوية للإنجاز
        let percentage = Math.round((currentConsumed / targetWater) * 100);
        if (percentage > 100) percentage = 100; // سقف الأنبوبة 100%

        waterProgressText.textContent = `${percentage}%`;
        waterWave.style.height = `${percentage}%`; // الأنيميشن بيتحرك هنا بسلاسة الـ CSS
    };

    // تشغيل التحديث الأول فور فتح الصفحة
    updateWaterUI();

    // إضافة الكوبايات عند الضغط (250 مل = 0.25 لتر)
    document.querySelectorAll('.cup-btn[data-amount]').forEach(button => {
        button.addEventListener('click', () => {
            currentConsumed += 0.25;
            localStorage.setItem('fitfuel_water_consumed', currentConsumed.toString());
            updateWaterUI();

            // رسالة تشجيعية عند الوصول للهدف الكلي
            if (currentConsumed >= targetWater && currentConsumed - 0.25 < targetWater) {
                alert("عاش يا بطل! قفلت هدف المياه اليومي وجسمك في أعلى مستويات الهيدريشن 💧🏆");
            }
        });
    });

    // زرار تصفير اليوم يدوياً
    btnResetWater.addEventListener('click', () => {
        if (confirm("هل تريد إعادة تصفير عداد المياه لليوم؟")) {
            currentConsumed = 0;
            localStorage.setItem('fitfuel_water_consumed', '0');
            updateWaterUI();
        }
    });
}