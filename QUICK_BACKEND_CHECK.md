# 🏃 QUICK BACKEND CHECK - 5 MINUTE TEST

---

## ✅ QUICK CHECKLIST:

### 1️⃣ Server start हो सकता है?
```powershell
cd "c:\Users\bhair\OneDrive\Documents\New project\server"
npm run dev
```

**Expected Output:**
```
AidConnect server running on port 5000
[MongoDB] Connected successfully.
```

✅ **हाँ** → आगे बढ़  
❌ **नहीं** → See "FIXES" section

---

### 2️⃣ MongoDB install है?
```powershell
# Check if MongoDB is installed
where mongod
```

✅ **Path दिखा** → MongoDB installed है  
❌ **नहीं** → Install करो या MongoDB Atlas use करो

---

### 3️⃣ .env file configured है?
```
server/.env खोल
Check करो:
MONGO_URI=mongodb://127.0.0.1:27017/aidconnect
```

✅ **Configured है** → आगे बढ़  
❌ **नहीं है** → Add करो

---

## 🔧 QUICK FIXES:

### ❌ If MongoDB नहीं है:

**Option A: MongoDB Local Install**
```
1. Download: https://www.mongodb.com/try/download/community
2. Install करो
3. Services में MongoDB check करो
4. Restart करो
```

**Option B: MongoDB Atlas (Recommended)**
```
1. Go: https://www.mongodb.com/cloud/atlas
2. Free account बना
3. Create cluster (free tier)
4. Get connection string
5. server/.env में paste करो:
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/aidconnect
```

---

### ❌ If npm packages नहीं हैं:

```powershell
cd server
npm install
```

---

### ❌ If MONGO_URI नहीं है:

```
server/.env खोल (या नया बना)

Add करो:
MONGO_URI=mongodb://127.0.0.1:27017/aidconnect
PORT=5000
CLIENT_URL=http://localhost:5173
```

---

## 🧪 SUPER QUICK TEST:

### Test 1: Server Start
```powershell
npm run dev
```
Wait 3 seconds, check console

### Test 2: Health Check
```
Browser/Postman खोल:
http://localhost:5000

Expected: {"message":"AidConnect API is running."}
```

### Test 3: Create User
```
Postman POST:
http://localhost:5000/api/users

Body:
{
  "name": "Test",
  "phone": "9999999999",
  "role": "volunteer",
  "longitude": 77.209,
  "latitude": 28.6139
}

Expected: User created with status 201
```

---

## 📊 STATUS REPORT:

| Check | Status | Fix |
|-------|--------|-----|
| Node.js installed | ✅ Should be | `node -v` |
| npm packages | ❓ Check | `npm install` in server/ |
| MongoDB running | ❓ Check | Start mongod.exe |
| server/.env | ❓ Check | Add MONGO_URI |
| Express running | ❓ Check | `npm run dev` |
| API responding | ❓ Check | Call GET / |

---

## 🚀 WHAT'S WORKING IN YOUR BACKEND:

✅ **Code Structure**: Perfect  
✅ **API Routes**: All defined  
✅ **Database Models**: All created  
✅ **Socket.io**: Integrated  
✅ **Error Handling**: Implemented  

❓ **Currently**: Not tested (MongoDB/Server setup)

---

## 🎯 NEXT ACTION:

1. **अभी करो**: `npm run dev` server directory में
2. **देख**: Console output क्या है
3. **Report**: Output यहाँ paste कर

**या**

1. Open करो: `BACKEND_TESTING.md`
2. Follow करो STEP 1-3
3. Report करो status

---

**कौन सा error आ रहा है? वो बता!** 🔍
