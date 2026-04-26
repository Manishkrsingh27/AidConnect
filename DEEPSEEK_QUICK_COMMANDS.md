# 🚀 DeepSeek - Quick Command Reference

**Bas ye copy-paste kar aur DeepSeek ko de!**

---

## QUICK PROMPTS (Copy-Paste Ready)

### ❌ URGENT - Dashboard Components:
```
Tu React developer hai. Mujhe 2 components chahiye:

1. VolunteerDashboard.jsx:
- Show list of emergencies nearby (from API)
- For each emergency: victim name, phone, distance, SOS time
- Accept button for each
- Real-time updates via Socket.io
- Nice design with TailwindCSS

2. VictimDashboard.jsx:
- Show current SOS status (pending/accepted/resolved)
- List of volunteers who got notified
- Name + phone of volunteer who accepted (if any)
- Live location of volunteer on map (if accepted)
- Cancel SOS button

Functional React components, hooks use kar, TailwindCSS styling.
Complete JSX code de direct use karne ke liye.
```

---

### ❌ URGENT - Socket.io Listeners:

```
React component mein Socket.io event listeners add karo.

Server se 'nearby-sos' event aata hai ye data ke saath:
{
  emergencyId: string,
  victimID: string,
  location: { coordinates: [lng, lat] },
  distanceKm: number,
  status: string,
  message: "A nearby civilian needs urgent help."
}

Jab event aaye:
1. State mein emergency add karo
2. Notification show karo (browser notification + sound)
3. Volunteer dashboard update karo
4. Auto-remove if volunteer disconnects

useEffect hook mein likho code.
```

---

### ❌ URGENT - Emergency Accept Endpoint:

```
Express.js backend mein ek new route add karo:

POST /api/emergencies/:id/accept
Request body: { volunteerId: string }

Kya kare:
1. Check emergency exists with that ID
2. Check volunteer exists
3. Update emergency: status = "accepted", add volunteerId
4. Save to MongoDB
5. Emit Socket.io event to victim: "volunteer-accepted" with volunteer details
6. Return updated emergency object

Error handling: 404 if not found, 400 if invalid data
```

---

### ❌ Victim Dashboard - Mark Complete:

```
POST /api/emergencies/:id/complete
Request: { volunteerId: string }

Kya kare:
1. Update emergency status = "resolved"
2. Notify volunteer: "Help complete ho gaya"
3. Return success

Victim ko button de: "Help Received - Complete SOS"
```

---

### 🔧 Fix Error Handling:

```
Client mein (React components) error handling add karo:

try {
  const result = await apiCall()
} catch (error) {
  if (error.response?.status === 404) show "Not found"
  if (error.response?.status === 400) show "Invalid data"
  if (error.message === 'Network Error') show "Internet problem"
  Show user-friendly message
}

Template dena complete form ke saath
```

---

### 🔧 Refactor Large App.jsx:

```
App.jsx bahut bada hai. Isko split karo:

components/
  ├── Header.jsx (Logo + Navigation)
  ├── Hero.jsx (Main banner)
  ├── Features.jsx (Feature cards)
  ├── Stats.jsx (Statistics)
  ├── Footer.jsx (Footer)
  ├── LoginModal.jsx (Login form)
  └── SignupModal.jsx (Signup form)

App.jsx sirf container rahega jo sab ko import karega.
Complete refactored code de.
```

---

### 🔑 Authentication - Add JWT:

```
Backend mein JWT token system add karo:

Login pe:
1. Phone verify karo
2. Generate JWT token: { userId, role, expiresIn: '7d' }
3. Send back token with user data

Client mein:
1. Store token in localStorage
2. Send token in every API request header: Authorization: Bearer <token>
3. Attach token on Socket connection

Add karo middleware check_token in backend.
```

---

### 📍 Google Maps Integration:

```
Frontend mein live map dena chahiye. 

Install: npm install @react-google-maps/api
npm install react-google-maps

Jab volunteer accept karey:
- Show victim location on map
- Show volunteer location on map
- Auto-update volunteer position real-time (every 5 sec)

Component return karega map with 2 markers.
```

---

### 🧪 Add Error Boundaries:

```
React error boundaries add karo:

ErrorBoundary.jsx component banao jo:
1. Catch errors in child components
2. Show nice error UI
3. Recovery button

App.jsx ko wrap kar ErrorBoundary mein.
```

---

### ⚡ Optimize Performance:

```
App.jsx mein ye improvements kar:

1. Large arrays ko paginate karo (20 items per page)
2. useCallback use kar event handlers mein
3. Memoize heavy components
4. Lazy load components
5. Remove unused re-renders

Current code dekh ke suggestions de.
```

---

### 🔐 Input Validation Middleware:

```
Backend mein validation middleware add karo:

validateUserInput middleware:
- Name: string, 3-50 chars
- Phone: 10 digits only
- Role: enum [volunteer, civilian, rescuer, admin]
- Coordinates: valid numbers

sanitize karo inputs (xss protection)
Handle errors with 400 status
```

---

## QUICK TIPS:

### Ek acha follow-up prompt:
```
Ye code likho: [paste code]
Isme ye feature chahiye: [describe]
Same style mein likho as existing code
Error handling add kar
Return complete code ready to use
```

### Bug fix ke liye:
```
Ye code error de raha:
[error message]

Code:
[paste code]

Fix kar aur explain karo kya problem tha
```

### Code review ke liye:
```
Ye code review kar:
[paste code]

Improvements suggest kar:
- Performance
- Security
- Readability
- Best practices
```

---

## WORKFLOW:

1. **Day 1**: Dashboard components + Socket listeners (4-5 hours)
2. **Day 2**: Emergency accept endpoint + error handling (3-4 hours)
3. **Day 3**: JWT auth + validation (3-4 hours)
4. **Day 4**: Testing + bug fixes (2-3 hours)

**Total: 3-4 days se complete!**

---

## Files To Send DeepSeek (If Needed):

Agar DeepSeek ko puri context chahiye to send kar:

1. **Project Structure**: CODEFLOW.md
2. **Execution Flows**: EXECUTION_PATHS.md
3. **Current Status**: PROJECT_STATUS.md
4. **Code files**: App.jsx, aidConnectApi.js, server.js

---

**Bas! Ab tu direct DeepSeek se kaam karwa le!** 🎯
