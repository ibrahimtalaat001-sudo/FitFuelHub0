import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, doc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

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
const db = getFirestore(app);

const userEmailSpan = document.getElementById('user-display-email');
const profileForm = document.getElementById('profile-form');
const btnSave = document.getElementById('btn-save');

let currentUserId = null;

onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUserId = user.uid;
        if (userEmailSpan) userEmailSpan.textContent = `مرحباً: ${user.email}`;
        preloadUserData();
    } else {
        alert("عفواً يا بطل، سجل دخولك أولاً!");
        window.location.href = "index.html";
    }
});

function preloadUserData() {
    const rawData = localStorage.getItem('fitfuel_user_data');
    if (rawData) {
        const userData = JSON.parse(rawData);
        
        const inputs = ['gender', 'weight', 'height', 'age', 'activity', 'goal'];
        inputs.forEach(id => {
            const element = document.getElementById(id);
            if (element && userData[id]) {
                element.value = userData[id];
                element.classList.add('auto-filled');
            }
        });
        
        if (btnSave) btnSave.textContent = "تعديل البيانات وإعادة الحساب 🔄";
    }
}

if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault(); 
        
        if (!currentUserId) {
            alert("خطأ في صلاحية المستخدم، أعد تسجيل الدخول.");
            return;
        }

        // قراءة قيم الـ Select والـ Inputs مباشرة وبأمان
        const gender = document.getElementById('gender').value;
        const weight = parseFloat(document.getElementById('weight').value);
        const height = parseFloat(document.getElementById('height').value);
        const age = parseInt(document.getElementById('age').value);
        const activity = parseFloat(document.getElementById('activity').value);
        const goal = document.getElementById('goal').value;

        if (!gender || !goal) {
            alert("من فضلك اختر الجنس والهدف أولاً يا كوتش!");
            return;
        }

        btnSave.textContent = "جاري حفظ وتجهيز خطتك... ⏳";
        btnSave.disabled = true;

        let bmr = 0;
        if (gender === 'male') {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
        } else {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
        }

        let tdee = Math.round(bmr * activity);
        let targetCalories = tdee;

        if (goal === 'cut') {
            targetCalories = tdee - 500; 
        } else {
            targetCalories = tdee + 400; 
        }

        let waterFactor = (gender === 'male') ? 0.035 : 0.030;
        let targetWater = (weight * waterFactor).toFixed(1);

        let proteinFactor = (goal === 'cut') ? 2.2 : 2.0; 
        let targetProtein = Math.round(weight * proteinFactor);

        const userData = {
            gender,
            weight,
            height,
            age,
            activity,
            goal,
            calculations: {
                tdee: tdee,
                targetCalories: targetCalories,
                targetWater: targetWater,
                targetProtein: targetProtein
            },
            lastUpdated: new Date().toISOString()
        };

        try {
            await setDoc(doc(db, "users_profiles", currentUserId), userData);
            localStorage.setItem('fitfuel_user_data', JSON.stringify(userData));
            alert("تم تفصيل نظامك الذكي بنجاح! جاهز لعرض النتائج لايف؟ 🏆");
            window.location.href = "dashboard.html"; 
        } catch (error) {
            console.error("Error saving profile: ", error);
            alert("حصلت مشكلة أثناء حفظ البيانات، تأكد من اتصالك وجرب تاني.");
            btnSave.textContent = "احفظ وافتح لوحة التحكم 🚀";
            btnSave.disabled = false;
        }
    });
}