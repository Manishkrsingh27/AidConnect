# 🧪 Backend Testing Guide - Check सब kaam kar raha है!

---

## ✅ STEP 1: Environment Setup Check

### Check if `.env` file है:
```
server/.env में ये होना चाहिए:

MONGO_URI=mongodb://127.0.0.1:27017/aidconnect
PORT=5000
CLIENT_URL=http://localhost:5173
```

### File check karne के लिए:
1. Open करो: `server/.env`
2. Check करो कि MONGO_URI है या नहीं
3. If नहीं है तो add करो ⬇️

---

## ✅ STEP 2: MongoDB को Start करो

### Windows पर MongoDB शुरू करना:

#### Option 1: Local MongoDB (Best)
```powershell
# PowerShell खोल
cd "C:\Program Files\MongoDB\Server\7.0\bin"  # या अपना version
.\mongod.exe
```

#### Option 2: MongoDB Atlas (Cloud - अगर local नहीं है)
```
1. Go: https://www.mongodb.com/cloud/atlas
2. Account बना / Login कर
3. Create Cluster
4. Connection string copy करो
5. server/.env में MONGO_URI paste करो
```

#### Option 3: Docker से (अगर installed है)
```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## ✅ STEP 3: Backend Server Start करो

### Terminal खोल (PowerShell):
```powershell
cd "c:\Users\bhair\OneDrive\Documents\New project\server"
npm install  # अगर पहली बार है
npm run dev  # server start करने के लिए
```

### Expected Output (सब ठीक है तो):
```
[MongoDB] Connecting to mongodb://127.0.0.1:27017/aidconnect
[MongoDB] Connected successfully.
AidConnect server running on port 5000
```

### अगर Error आए:
```
❌ "[MongoDB] MONGO_URI is missing"
→ server/.env में MONGO_URI add कर

❌ "ECONNREFUSED"
→ MongoDB server नहीं चल रहा (STEP 2 repeat कर)

❌ "Cannot find module"
→ npm install फिर से कर
```

---

## ✅ STEP 4: API Testing

### Tool: Postman या Thunder Client (VS Code extension)

### Test 1: Server Health Check
```
GET http://localhost:5000

Expected Response:
{
  "message": "AidConnect API is running."
}

Status: 200 ✅
```

### Test 2: Create User (Signup)
```
POST http://localhost:5000/api/users

Headers:
Content-Type: application/json

Body (JSON):
{
  "name": "Raj Kumar",
  "phone": "9876543210",
  "role": "volunteer",
  "longitude": 77.209,
  "latitude": 28.6139
}

Expected Response (201 Created):
{
  "_id": "...",
  "name": "Raj Kumar",
  "phone": "9876543210",
  "role": "volunteer",
  "location": {
    "type": "Point",
    "coordinates": [77.209, 28.6139]
  },
  "isAvailable": true,
  "createdAt": "...",
  "updatedAt": "..."
}

Status: 201 ✅
```

### Test 3: Login User
```
POST http://localhost:5000/api/users/login

Body (JSON):
{
  "phone": "9876543210"
}

Expected Response (200 OK):
{
  "message": "Login successful.",
  "user": {
    "_id": "...",
    "name": "Raj Kumar",
    "phone": "9876543210",
    ...
  }
}

Status: 200 ✅
```

### Test 4: Create Emergency (SOS)
```
POST http://localhost:5000/api/emergencies/request-help

Body (JSON):
{
  "victimID": "[paste _id from Test 2]",
  "longitude": 77.209,
  "latitude": 28.6139
}

Expected Response (201 Created):
{
  "message": "SOS created and broadcast to nearby online volunteers.",
  "emergency": {
    "_id": "...",
    "victimID": "...",
    "location": {
      "type": "Point",
      "coordinates": [77.209, 28.6139]
    },
    "status": "pending",
    "notifiedVolunteers": [],
    "createdAt": "..."
  },
  "nearbyVolunteers": 0,
  "notifiedVolunteers": 0
}

Status: 201 ✅
```

### Test 5: Get All Emergencies
```
GET http://localhost:5000/api/emergencies

Expected Response (200 OK):
[
  {
    "_id": "...",
    "victimID": { ... },
    "location": { ... },
    "status": "pending",
    ...
  }
]

Status: 200 ✅
```

### Test 6: Update Location
```
PATCH http://localhost:5000/api/users/[userId]/location

Body (JSON):
{
  "longitude": 77.215,
  "latitude": 28.620
}

Expected Response (200 OK):
{
  "_id": "...",
  "location": {
    "type": "Point",
    "coordinates": [77.215, 28.620]
  },
  ...
}

Status: 200 ✅
```

---

## ✅ STEP 5: Common Issues & Fixes

### ❌ Issue: "Cannot POST /api/users"
**Solution**: Express server नहीं चल रहा
```
Fix: npm run dev फिर से कर
```

### ❌ Issue: "ECONNREFUSED" MongoDB error
**Solution**: MongoDB नहीं चल रहा
```
Fix: MongoDB server start कर (STEP 2)
```

### ❌ Issue: "MONGO_URI is missing"
**Solution**: .env file configure नहीं है
```
Fix: server/.env बना और MONGO_URI add कर
```

### ❌ Issue: "Invalid coordinates"
**Solution**: Latitude/Longitude wrong format
```
Fix: Longitude: -180 to 180
     Latitude: -90 to 90
     
Correct: longitude: 77.209, latitude: 28.6139
Wrong: longitude: 77.209000, latitude: 28.6139000 (zyada precision)
```

### ❌ Issue: Geospatial query error
**Solution**: 2dsphere index नहीं है
```
Fix: Database में index create करो:
db.users.createIndex({ location: "2dsphere" })
```

### ❌ Issue: "Cannot find module 'dotenv'"
**Solution**: Dependencies install नहीं हुई
```
Fix: npm install
```

---

## ✅ STEP 6: Advanced Testing

### Test Geospatial Query (5km radius):

#### Create 2 volunteers पहले:
```
Volunteer 1:
POST /api/users
{
  "name": "Alice",
  "phone": "9111111111",
  "role": "volunteer",
  "longitude": 77.209,
  "latitude": 28.6139
}

Volunteer 2:
POST /api/users
{
  "name": "Bob",
  "phone": "9222222222",
  "role": "volunteer",
  "longitude": 77.300,  // 10km away (नहीं मिलेगा)
  "latitude": 28.7000
}
```

#### फिर Create Emergency:
```
POST /api/emergencies/request-help
{
  "victimID": "[volunteer1's id]",
  "longitude": 77.209,
  "latitude": 28.6139
}
```

#### Check Result:
- nearbyVolunteers should be 1 (only Alice, Bob is 10km away)
- notifiedVolunteers should be 0 (सब offline हैं)

---

## ✅ STEP 7: Socket.io Testing

### Backend Socket.io Status:
```
Server logs में दिखना चाहिए:
[Socket.io] Server started with CORS
```

### Manual Test:
1. Open: https://socket.io/socket.io/?EIO=4&transport=websocket&sid=test
2. Check: Connection कि status

### Better: Frontend से test करो
```
client को start कर (npm run dev)
Browser console में check करो:
✅ Socket connected
✅ Socket.io events emitted
```

---

## 🎯 Backend Checklist

### Database:
- [ ] MongoDB installed/running
- [ ] MONGO_URI in server/.env
- [ ] Connection successful

### Server:
- [ ] npm install done
- [ ] npm run dev working
- [ ] Port 5000 running
- [ ] No console errors

### Routes:
- [ ] GET / working
- [ ] POST /api/users working
- [ ] POST /api/users/login working
- [ ] PATCH /api/users/:id/location working
- [ ] POST /api/emergencies/request-help working
- [ ] GET /api/emergencies working

### Socket.io:
- [ ] Socket.io server initialized
- [ ] CORS configured
- [ ] Handlers registered

### Geospatial:
- [ ] 2dsphere index exists
- [ ] Coordinates validated
- [ ] 5km query working

---

## 🔧 Quick Diagnosis Script

Run this in server directory:
```powershell
# Check if npm packages installed
npm list express mongoose socket.io

# Check Node version
node --version

# Test MongoDB connection
node -e "require('dotenv').config(); console.log('MONGO_URI:', process.env.MONGO_URI)"
```

---

## 📊 Expected Output When Everything Working:

### Terminal 1 (MongoDB):
```
2026-04-25T12:00:00.000+0000 [initandlisten] waiting for connections on port 27017
```

### Terminal 2 (Backend):
```
[MongoDB] Connected successfully.
AidConnect server running on port 5000
[Socket.io] Handlers registered
```

### Postman Response:
```
Status: 200 - 201 (all successful)
Response time: < 500ms
No errors in response
```

---

## 🚀 Next Steps (अगर सब ठीक है):

1. ✅ Start client: `npm run dev --prefix client`
2. ✅ Open: http://localhost:5173
3. ✅ Try signup
4. ✅ Try SOS
5. ✅ Check console for errors

---

## 💡 Pro Tips:

✅ Keep MongoDB running हमेशा  
✅ Keep server running terminal में  
✅ Browser console check करो errors के लिए  
✅ Network tab में requests देख  
✅ Server logs में errors देख  

---

## ❓ Common Questions:

**Q: Backend चल रहा है पर frontend काम नहीं?**
A: Check करो:
- CORS enable है?
- CLIENT_URL सही है?
- Network tab में request successful है?

**Q: Database में data नहीं दिख रहा?**
A: Check करो:
- MongoDB चल रहा है?
- MONGO_URI सही है?
- Database actual create हुआ?

**Q: Geospatial query काम नहीं कर रहा?**
A: Check करो:
- Index create है: `db.users.createIndex({ location: "2dsphere" })`
- Coordinates valid हैं?
- Query सही है?

---

**अब बता! Backend में क्या problem है?** 🔍
