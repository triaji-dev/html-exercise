# 🚀 Demo Mode - Panduan Cepat

## ⚡ Cara Termudah Test Website

### 1️⃣ **Start Server**
```bash
npm run dev:local
```

### 2️⃣ **Buka Browser**
- Go to: `http://localhost:3000`

### 3️⃣ **Klik Tombol Demo**
- Klik: `🚀 Try Demo (No Signup Required)`
- Akan langsung redirect ke quiz page

### 4️⃣ **Mulai Quiz**
- Quiz Level 1 (Beginner) akan langsung terbuka
- 10 pertanyaan random
- Timer per pertanyaan
- Jawab semua lalu lihat hasil

---

## 🔧 Jika Demo Button Tidak Berfungsi

### **Alternatif Manual:**

1. **Buka Browser Console** (F12 → Console)

2. **Jalankan perintah ini:**
```javascript
// Set demo mode
localStorage.setItem('token', 'demo-token-' + Date.now());
localStorage.setItem('userEmail', 'demo@test.com');
localStorage.setItem('isDemo', 'true');
localStorage.setItem('demoProgress', JSON.stringify({
    beginner: 0, intermediate: 0, advanced: 0
}));

// Go to quiz
window.location.href = '/quiz?level=beginner';
```

3. **Tekan Enter** → Langsung ke quiz page!

---

## 🎯 Testing Scenarios

### ✅ **Langsung Test Quiz:**
```
http://localhost:3000/quiz?level=beginner
```

### ✅ **Test Results Page:**
- Selesaikan quiz dulu
- Atau langsung ke: `http://localhost:3000/results`

### ✅ **Test Certificate Page:**
```
http://localhost:3000/certification
```

---

## 📱 Features Yang Bisa Ditest

- ✅ **Quiz System** - 10 questions random
- ✅ **Timer** - Countdown per question  
- ✅ **Scoring** - Percentage calculation
- ✅ **Progress Tracking** - LocalStorage based
- ✅ **Level Unlocking** - 80%+ rule
- ✅ **Results Analysis** - Detailed breakdown
- ✅ **Certificate Generation** - For qualified users
- ✅ **Responsive Design** - Mobile/tablet/desktop

---

## 🚨 Quick Troubleshooting

**Server tidak jalan?**
```bash
npm install
npm run prepare
npm run dev:local
```

**Quiz tidak load?**
```bash
npm run prepare  # Regenerate questions
```

**Demo mode reset?**
```javascript
localStorage.clear();  // Clear all data
```

**Direct quiz access:**
```
http://localhost:3000/quiz?level=beginner
```

---

## ✨ Pro Tips

1. **Browser DevTools** (F12) untuk debugging
2. **Console** untuk error messages  
3. **Application → LocalStorage** untuk lihat data demo
4. **Network tab** untuk monitor API calls
5. **Responsive mode** untuk test mobile

**Happy Testing!** 🎉