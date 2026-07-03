// ==================== 1. الـ Imports في أول الملف إجبارياً ====================
import { GoogleGenerativeAI } from "https://esm.run/@google/generative-ai";

// ==================== 2. قاعدة بيانات الوجبات الذكية ====================
const mealsDatabase = {
    bulk: {
        title: "نظام الضخامة العضلية النظيف ⚡",
        breakfast: {
            standard: {
                title: "فطور الأبطال الفاخر 🍳",
                ingredients: ["4 بيضات كاملة مسلوقة", "100 جرام شوفان بالحليب كامل الدسم", "موزة كبيرة", "ملعقة عسل نحل طبيعي"],
                macros: { cal: 750, prot: 35, carb: 90 }
            },
            economic: {
                title: "فطور الضخامة الاقتصادي الموفر 💸",
                ingredients: ["5 بيضات مسلوقة (3 كاملين + 2 بياض)", "150 جرام بطاطا حلوة مشوية", "ملعقة كبيرة فول سوداني مطحون"],
                macros: { cal: 620, prot: 32, carb: 65 }
            }
        },
        lunch: {
            standard: {
                title: "غداء الفرامات وتكبير العضلات 🍗",
                ingredients: ["200 جرام صدور دجاج مشوية", "250 جرام أرز بسمتي مسلوق", "طبق سلطة خضراء كبير بالليمون", "نصف حبة أفوكادو"],
                macros: { cal: 850, prot: 55, carb: 80 }
            },
            economic: {
                title: "غداء البروتين الاقتصادي المدمر 🥩",
                ingredients: ["150 جرام كبدة دجاج (مشوية كبد وقوانص)", "250 جرام مكرونة مسلوقة", "صلصة طماطم خفيفة", "طبق سلطة بلدي"],
                macros: { cal: 780, prot: 45, carb: 85 }
            }
        },
        dinner: {
            standard: {
                title: "عشاء الاستشفاء العضلي اللذيذ 🥛",
                ingredients: ["200 جرام جبنة قريش دهن خفيف", "علبة زبادي يوناني كبير", "30 جرام مكسرات مشكلة (لوز وكاجو)"],
                macros: { cal: 480, prot: 38, carb: 15 }
            },
            economic: {
                title: "عشاء قريش التوفيري العملاق 🧀",
                ingredients: ["250 جرام جبنة قريش بلدي", "ملعقة زيت زيتون", "خيار وطماطم مقطعة", "نصف رغيف عيش بلدي"],
                macros: { cal: 420, prot: 32, carb: 30 }
            }
        }
    },
    cut: {
        title: "نظام التنشيف الحاد وحرق الدهون 🔥",
        breakfast: {
            standard: {
                title: "فطور التنشيف وحظر الدهون 🥚",
                ingredients: ["1 بيضة كاملة + 4 بياض بيض مخفوق", "50 جرام شوفان بمياه مغلية", "فراولة أو توت (50 جرام)"],
                macros: { cal: 390, prot: 28, carb: 40 }
            },
            economic: {
                title: "فطور التنشيف الاقتصادي السريع ☕",
                ingredients: ["3 بيضات مسلوقة جيدا", "قطعة جبنة قريش صغيرة (50 جرام)", "خيار مقطع شرائح بدون حدود"],
                macros: { cal: 310, prot: 26, carb: 8 }
            }
        },
        lunch: {
            standard: {
                title: "غداء حرق الدهون الفاخر 🐟",
                ingredients: ["200 جرام سمك فيليه مشوي أو تونة لايت مصفاة", "100 جرام أرز بني مسلوق", "سوتيه بروكلي وفاصوليا خضراء"],
                macros: { cal: 490, prot: 48, carb: 35 }
            },
            economic: {
                title: "غداء التنشيف الاقتصادي الذكي 🍛",
                ingredients: ["150 جرام عدس أصفر مسلوق (شوربة دافية)", "1 بيضة مسلوقة بجانبه للبروتين الكافي", "طبق سلطة خضراء عملاق"],
                macros: { cal: 420, prot: 30, carb: 45 }
            }
        },
        dinner: {
            standard: {
                title: "عشاء ما قبل النوم النظيف 🥛",
                ingredients: ["200 جرام جبنة قريش لايت", "علبة زبادي طبيعي لايت"],
                macros: { cal: 260, prot: 30, carb: 10 }
            },
            economic: {
                title: "عشاء التنشيف الموفر والمشبع 🧊",
                ingredients: ["علبة تونة قطع في محلول ملحي ومصفاة", "طبق خس وجرجير كبير جدا للشبع"],
                macros: { cal: 210, prot: 28, carb: 5 }
            }
        }
    }
};

// ==================== 3. إدارة الحالة (State Management) ====================
let currentGoal = "bulk"; 
let currentTab = "breakfast"; 
let isEconomicMode = false; 

// المفتاح الجديد المفتوح والمفعل من الـ AI Studio
const GEMINI_API_KEY = "AQ.Ab8RN6I2IL8ngQId34RhdYQsKIVq-01vH1OBWRNjKITSMfzDCA";

// عناصر الواجهة
const mealPlanTypeSpan = document.getElementById('meal-plan-type');
const mealTitle = document.getElementById('meal-title');
const mealTimeTag = document.getElementById('meal-time-tag');
const ingredientsList = document.getElementById('meal-ingredients-list');
const mCal = document.getElementById('m-cal');
const mProt = document.getElementById('m-prot');
const mCarb = document.getElementById('m-carb');
const btnEconomicToggle = document.getElementById('btn-economic-toggle');
const textBtnEco = btnEconomicToggle ? btnEconomicToggle.querySelector('.text-btn') : null;

const btnTriggerAi = document.getElementById('btn-trigger-ai');
const aiUserFridge = document.getElementById('ai-user-fridge');
const aiResponseBox = document.getElementById('ai-response-box');

// ==================== 4. تشغيل السكريبت والدوال الحركية ====================
document.addEventListener('DOMContentLoaded', () => {
    const rawData = localStorage.getItem('fitfuel_user_data');
    if (rawData) {
        const userData = JSON.parse(rawData);
        currentGoal = userData.goal || "bulk";
    } else {
        currentGoal = "bulk"; 
    }

    if (mealPlanTypeSpan) mealPlanTypeSpan.textContent = mealsDatabase[currentGoal].title;

    renderCurrentMeal();

    // النقل بين التابات
    document.querySelectorAll('.tab-btn').forEach(button => {
        button.addEventListener('click', () => {
            const activeTab = document.querySelector('.tab-btn.active');
            if (activeTab) activeTab.classList.remove('active');
            button.classList.add('active');
            currentTab = button.getAttribute('data-tab');
            renderCurrentMeal();
        });
    });

    // تشغيل التبديل الاقتصادي
    if (btnEconomicToggle && textBtnEco) {
        btnEconomicToggle.addEventListener('click', () => {
            isEconomicMode = !isEconomicMode;

            if (isEconomicMode) {
                btnEconomicToggle.style.backgroundColor = "rgba(0, 204, 102, 0.1)";
                btnEconomicToggle.style.borderStyle = "solid";
                textBtnEco.textContent = "العودة للمنيو الفاخر الأساسي 👑";
            } else {
                btnEconomicToggle.style.backgroundColor = "transparent";
                btnEconomicToggle.style.borderStyle = "dashed";
                textBtnEco.textContent = "التحويل للبديل الاقتصادي الموفر 💸";
            }
            renderCurrentMeal();
        });
    }
});

// دالة رندرة الوجبات الثابتة
function renderCurrentMeal() {
    const modeKey = isEconomicMode ? "economic" : "standard";
    const mealData = mealsDatabase[currentGoal][currentTab][modeKey];

    if (!mealData) return;

    if (mealTitle) mealTitle.textContent = mealData.title;
    if (mCal) mCal.textContent = mealData.macros.cal;
    if (mProt) mProt.textContent = mealData.macros.prot;
    if (mCarb) mCarb.textContent = mealData.macros.carb;

    if (mealTimeTag) {
        if (currentTab === 'breakfast') mealTimeTag.textContent = "صباحاً 🌅";
        if (currentTab === 'lunch') mealTimeTag.textContent = "عصراً ☀️";
        if (currentTab === 'dinner') mealTimeTag.textContent = "مساءً 🌃";
    }

    if (ingredientsList) {
        ingredientsList.innerHTML = "";
        mealData.ingredients.forEach(ingredient => {
            const li = document.createElement('li');
            li.textContent = ingredient;
            ingredientsList.appendChild(li);
        });
    }
}

// ==================== 5. تشغيل منطق الـ AI المحدث بالـ Fetch المباشر ====================
if (btnTriggerAi) {
    btnTriggerAi.addEventListener('click', async () => {
        const ingredientsText = aiUserFridge.value.trim();

        if (!ingredientsText) {
            alert("يا بطل اكتب أي أكل متاح في تلاجتك الأول عشان الـ AI يعرف يفكرلك!");
            return;
        }

        // إظهار رسالة الانتظار
        aiResponseBox.style.display = "block";
        aiResponseBox.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 10px 0;">
                <span style="font-size: 24px; animation: spin 1s linear infinite;">⏳</span>
                <p style="margin: 0; font-weight: bold; color: #f60;">الكابتن الذكي بيحضرلك الخلطة السحرية حالياً... 💪🔥</p>
                <span style="font-size: 13px; color: #aaa;">ثواني والوجبة تكون جاهزة للفرام!</span>
            </div>
        `;
        btnTriggerAi.disabled = true;
        btnTriggerAi.textContent = "جاري الطبخ... ⏳";

        const prompt = `أنت كابتن جيم مصري محترف وخبير تغذية. ابتكر وجبة صحية ومحسوبة بدقة من هذه المكونات فقط المتاحة في المنزل: ${ingredientsText}. الهدف الرياضي الحالي للمستخدم هو: ${currentGoal === 'bulk' ? 'تضخيم وبناء عضلات صافية' : 'تنشيف قاسي وحرق دهون المتراكمة'}. اكتب المكونات والماكروز التقريبية باختصار وبنقاط واضحة جداً مستخدماً وسم <br> للسطور الجديدة وبأسلوب حماسي يشجع على التمرين.`;

        // تم ربط الرابط بالمفتاح الجديد المفتوح والمفعل بنجاح فوق (GEMINI_API_KEY)
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }]
                })
            });

            if (!response.ok) {
                throw new Error(`API Status Error: ${response.status}`);
            }

            const data = await response.json();
            const responseText = data.candidates[0].content.parts[0].text;

            if (responseText) {
                let formattedText = responseText
                    .replace(/\n/g, '<br>') 
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') 
                    .replace(/\*(.*?)/g, '• $1'); 

                aiResponseBox.innerHTML = `<div style="text-align: right; line-height: 1.6; color: #fff;">${formattedText}</div>`;
            } else {
                aiResponseBox.innerHTML = "❌ السيرفر لم يرسل بيانات كاملة، جرب صياغة المكونات بشكل آخر.";
            }

        } catch (error) {
            console.error("Gemini Fetch Error Details:", error);
            aiResponseBox.innerHTML = `❌ حصلت مشكلة في الاتصال بالذكاء الاصطناعي.<br><span style="font-size: 12px; color: #ff3333;">السبب: تأكد من حالة الإنترنت لديك وجرب مرة أخرى.</span>`;
        } finally {
            btnTriggerAi.disabled = false;
            btnTriggerAi.textContent = "توليد الوجبة السحرية فوراً 🚀";
        }
    });
}