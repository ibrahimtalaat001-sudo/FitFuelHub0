// ==================== 1. استيراد دوال الفايربيز الأساسية ====================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    GoogleAuthProvider, 
    signInWithPopup 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// ==================== 2. إعدادات السيرفر الحقيقية الخاصة بك ====================
const firebaseConfig = {
    apiKey: "AIzaSyBnXa9qbsOVILJfW2vjkVR97HrTTNwG7ek",
    authDomain: "fitfuelhub-84261.firebaseapp.com",
    projectId: "fitfuelhub-84261",
    storageBucket: "fitfuelhub-84261.firebasestorage.app",
    messagingSenderId: "381236168066",
    appId: "1:381236168066:web:926618044d40f272c07b9b",
    measurementId: "G-7X0K6GC1R1"
};

// ==================== 3. تشغيل الفايربيز ====================
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// ==================== 4. جلب عناصر الواجهة ====================
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const btnLogin = document.getElementById('btn-login');
const btnGoogle = document.getElementById('btn-google');
const toggleSignupLink = document.getElementById('toggle-signup');

let isSignUpMode = false;

// ==================== 5. التبديل بين الدخول والتسجيل ====================
if (toggleSignupLink) {
    toggleSignupLink.addEventListener('click', (e) => {
        e.preventDefault();
        isSignUpMode = !isSignUpMode;

        if (isSignUpMode) {
            btnLogin.textContent = "إنشاء حساب جديد 🚀";
            toggleSignupLink.textContent = "لديك حساب بالفعل؟ سجل دخولك";
            document.querySelector('.brand-tagline').textContent = "انضم إلينا وابدأ رحلة التغيير الآن";
        } else {
            btnLogin.textContent = "تسجيل الدخول";
            toggleSignupLink.textContent = "إنشاء حساب جديد";
            document.querySelector('.brand-tagline').textContent = "بوابتك الذكية لتفصيل الدايت والتدريب";
        }
    });
}

// ==================== 6. زرار الفورم الرئيسي ====================
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // إيقاف إعادة تحميل الصفحة الإجباري لنجاح الـ async

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (password.length < 6) {
            alert("يا بطل، كلمة المرور لازم متقلش عن 6 عناصر!");
            return;
        }

        if (isSignUpMode) {
            try {
                btnLogin.textContent = "جاري إنشاء الحساب... ⏳";
                await createUserWithEmailAndPassword(auth, email, password);
                alert("تم إنشاء حسابك بنجاح! يلا بينا نسجل بيانات جسمك 💪");
                
                // التوجيه الذكي: الحساب الجديد يروح لصفحة إدخال البيانات وحساب السعرات
                window.location.href = "setup.html"; 
            } catch (error) {
                btnLogin.textContent = "إنشاء حساب جديد 🚀";
                handleAuthErrors(error.code);
            }
        } else {
            try {
                btnLogin.textContent = "جاري تسجيل الدخول... ⏳";
                await signInWithEmailAndPassword(auth, email, password);
                
                // التوجيه الذكي: الحساب القديم يدخل علطول على لوحة التحكم
                window.location.href = "dashboard.html"; 
            } catch (error) {
                btnLogin.textContent = "تسجيل الدخول";
                handleAuthErrors(error.code);
            }
        }
    });
}

// ==================== 7. الدخول عبر جوجل ====================
if (btnGoogle) {
    btnGoogle.addEventListener('click', async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            alert(`أهلاً بك يا ${result.user.displayName} 🏆`);
            
            // عند الدخول بجوجل، بنبعته للداشبورد وهي هناك هتفحص لو ملوش داتا هترجعه للفورم تلقائي
            window.location.href = "dashboard.html";
        } catch (error) {
            if (error.code !== 'auth/popup-closed-by-user') {
                alert("حصلت مشكلة أثناء الدخول بجوجل، تأكد من تفعيل السيرفر.");
            }
        }
    });
}

// ==================== 8. معالجة الأخطاء باللغة العربية ====================
function handleAuthErrors(errorCode) {
    switch (errorCode) {
        case 'auth/email-already-in-use':
            alert("الإيميل ده متسجل بيه حساب قبل كده يا ريس!");
            break;
        case 'auth/invalid-email':
            alert("صيغة البريد الإلكتروني مش مظبوطة.");
            break;
        case 'auth/weak-password':
            alert("الباسورد ضعيف جداً، خليه أكتر من 6 عناصر.");
            break;
        case 'auth/invalid-credential':
            alert("الإيميل أو كلمة المرور غير صحيحة، تأكد منهم.");
            break;
        default:
            alert("خطأ في الاتصال بالسيرفر. تأكد من تفعيل الـ Authentication في لوحة Firebase Console.");
    }
}