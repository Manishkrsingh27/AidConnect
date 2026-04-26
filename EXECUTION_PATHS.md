# AidConnect: Detailed Code Execution Paths

## EXECUTION PATH 1: Emergency SOS Request (Most Complex Flow)

### Trigger Point
```
User clicks "Send SOS" button in React component
```

### Step-by-Step Execution

```
STEP 1: CLIENT SIDE - Get Location
─────────────────────────────────────
File: client/src/App.jsx

Action: User clicks "Send SOS"
  → Get current location: { longitude: 77.209, latitude: 28.6139 }
  → Get user ID from state: victimID
  
Code:
  const { longitude, latitude } = userLocation;
  await requestEmergency({ victimID, longitude, latitude });
```

```
STEP 2: CLIENT SIDE - HTTP Request via Axios
──────────────────────────────────────────────
File: client/src/api/aidConnectApi.js

Function: requestEmergency()

Code:
  export async function requestEmergency({ victimID, longitude, latitude }) {
    const { data } = await api.post("/api/emergencies/request-help", {
      victimID,
      longitude,
      latitude
    });
    return data;
  }

Action: Sends POST request to http://localhost:5000/api/emergencies/request-help
Payload: { victimID: "abc123", longitude: 77.209, latitude: 28.6139 }
```

```
STEP 3: SERVER SIDE - Route Handler
──────────────────────────────────
File: server/src/routes/emergencyRoutes.js
Handler: POST /api/emergencies/request-help

Code Structure:
  router.post('/request-help', async (req, res) => {
    const { victimID, longitude, latitude } = req.body;
    
    // Create emergency document
    const emergency = new Emergency({
      victimID,
      location: {
        type: "Point",
        coordinates: [longitude, latitude]
      }
    });
    
    await emergency.save();
  });
```

```
STEP 4: SERVER SIDE - Geospatial Database Query
────────────────────────────────────────────────
File: server/src/models/User.js

MongoDB Query Execution:
  
  Collection: "users"
  Query: {
    "location": {
      "$near": {
        "$geometry": {
          "type": "Point",
          "coordinates": [77.209, 28.6139]
        },
        "$maxDistance": 5000
      }
    },
    "role": { "$in": ["volunteer", "rescuer"] }
  }
  
  Options: { limit: 20, sort: { distance: 1 } }

Result: Returns array of nearby volunteers
  [
    { _id: "vol1", name: "Alice", role: "volunteer", distance: 1200 },
    { _id: "vol2", name: "Bob", role: "rescuer", distance: 2300 },
    { _id: "vol3", name: "Charlie", role: "volunteer", distance: 3100 }
  ]
```

```
STEP 5: SERVER SIDE - Socket.io Emission
─────────────────────────────────────────
File: server/src/socket/socketHub.js
Function: emitToNearbyVolunteers()

Code Execution:

  export function emitToNearbyVolunteers(io, volunteers, eventName, payloadBuilder) {
    let emittedCount = 0;
    
    // For each volunteer
    volunteers.forEach((volunteer) => {
      // Look up their socket ID from connectedUsers map
      const socketId = connectedUsers.get(String(volunteer._id));
      
      if (!socketId) return;  // Skip if not connected
      
      // Build custom payload for this volunteer
      const payload = payloadBuilder(volunteer);
      
      // Send to specific socket
      io.to(socketId).emit(eventName, payload);
      emittedCount++;
    });
    
    return emittedCount;
  }

Execution Details:
  
  Loop iteration 1:
    ├─ volunteer._id = "vol1"
    ├─ Look in connectedUsers: "vol1" → socketId_xyz123
    ├─ Found: Send emit
    ├─ io.to("xyz123").emit("emergency-alert", {
    │   victimLocation: { lat: 28.6139, lng: 77.209 },
    │   emergencyID: "emer_abc",
    │   distance: 1200
    │ })
    └─ emittedCount++
  
  Loop iteration 2:
    ├─ volunteer._id = "vol2"
    ├─ Look in connectedUsers: "vol2" → socketId_def456
    ├─ Found: Send emit
    └─ emittedCount++
  
  Loop iteration 3:
    ├─ volunteer._id = "vol3"
    ├─ Look in connectedUsers: "vol3" → NOT FOUND
    ├─ Not connected right now: Skip
    └─ emittedCount stays same
  
  Return emittedCount = 2
```

```
STEP 6: SERVER SIDE - HTTP Response
─────────────────────────────────────
File: server/src/routes/emergencyRoutes.js

Response Sent:
  
  Status: 200 OK
  Body: {
    success: true,
    emergency: {
      _id: "emer_abc",
      victimID: "abc123",
      location: { coordinates: [77.209, 28.6139] },
      status: "pending"
    },
    emittedCount: 2,
    volunteers: [
      { _id: "vol1", name: "Alice", distance: 1200 },
      { _id: "vol2", name: "Bob", distance: 2300 }
    ]
  }
```

```
STEP 7: CLIENT SIDE - Handle Response
──────────────────────────────────────
File: client/src/App.jsx

Code:
  try {
    const result = await requestEmergency({...});
    setState({
      emergency: result.emergency,
      alertSent: true,
      volunteersNotified: result.emittedCount
    });
    showNotification(`Alert sent to ${result.emittedCount} volunteers!`);
  } catch (error) {
    showNotification("Failed to send SOS");
  }

UI Update:
  ✓ Display "Alert sent to 2 volunteers!"
  ✓ Show emergency details
  ✓ Update live tracking UI
```

```
STEP 8: VOLUNTEER CLIENT SIDE - Receive Socket Event
──────────────────────────────────────────────────────
File: client/src/socket.js

Socket Connection Already Established:
  
  socket.connect()  // Called when volunteer opens app
  
Socket Event Listener:
  
  socket.on("emergency-alert", (payload) => {
    // Handle emergency alert
    const {
      victimLocation,
      emergencyID,
      distance
    } = payload;
    
    setState({
      activeEmergency: {
        id: emergencyID,
        location: victimLocation,
        distance: distance
      },
      showAlert: true
    });
    
    playSound("alert.mp3");
    showBrowserNotification(`Emergency ${distance}m away!`);
  });

Visual Output (Volunteer's Browser):
  1. Browser notification pops up
  2. Alert sound plays
  3. Map shows emergency location
  4. "Accept" / "Decline" buttons appear
  5. Volunteer's UI re-renders with new emergency
```

---

## EXECUTION PATH 2: User Registration

```
STEP 1: CLIENT SIDE - Form Submission
──────────────────────────────────────
File: client/src/App.jsx

User enters:
  ├─ name: "Alice Johnson"
  ├─ phone: "9876543210"
  ├─ role: "volunteer"
  └─ location: { longitude: 77.209, latitude: 28.6139 }

Function called:
  createUser({
    name: "Alice Johnson",
    phone: "9876543210",
    role: "volunteer",
    longitude: 77.209,
    latitude: 28.6139
  })
```

```
STEP 2: CLIENT SIDE - Axios Request
─────────────────────────────────────
File: client/src/api/aidConnectApi.js

Code:
  const api = axios.create({
    baseURL: "http://localhost:5000"
  });

  export async function createUser({ name, phone, role, longitude, latitude }) {
    const { data } = await api.post("/api/users", {
      name,
      phone,
      role,
      longitude,
      latitude
    });
    return data;
  }

Network:
  POST http://localhost:5000/api/users
  
  Request Headers:
    Content-Type: application/json
    
  Request Body:
    {
      "name": "Alice Johnson",
      "phone": "9876543210",
      "role": "volunteer",
      "longitude": 77.209,
      "latitude": 28.6139
    }
```

```
STEP 3: SERVER SIDE - Route Handler
────────────────────────────────────
File: server/src/routes/userRoutes.js

Handler: POST /api/users

Code:
  router.post('/', async (req, res) => {
    const { name, phone, role, longitude, latitude } = req.body;
    
    // Validate inputs
    if (!name || !phone || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(409).json({ error: "Phone already registered" });
    }
    
    // Create new user
    const newUser = new User({
      name,
      phone,
      role,
      location: {
        type: "Point",
        coordinates: [longitude, latitude]
      }
    });
    
    await newUser.save();
    
    res.status(201).json({
      success: true,
      user: newUser
    });
  });
```

```
STEP 4: SERVER SIDE - Database Write
───────────────────────────────────────
MongoDB Operation:

  Database: "aidconnect"
  Collection: "users"
  
  Insert Operation:
    Document {
      _id: ObjectId("6706c4f8a1b2c3d4e5f6g7h8"),
      name: "Alice Johnson",
      phone: "9876543210",
      role: "volunteer",
      location: {
        type: "Point",
        coordinates: [77.209, 28.6139]
      },
      createdAt: 2026-04-25T12:34:56.000Z,
      updatedAt: 2026-04-25T12:34:56.000Z
    }
  
  Geospatial Index Used:
    db.users.createIndex({ location: "2dsphere" })
    
  Result: User inserted successfully
```

```
STEP 5: SERVER SIDE - Response
───────────────────────────────
Response:
  Status: 201 Created
  Body: {
    success: true,
    user: {
      _id: "6706c4f8a1b2c3d4e5f6g7h8",
      name: "Alice Johnson",
      phone: "9876543210",
      role: "volunteer",
      location: {
        type: "Point",
        coordinates: [77.209, 28.6139]
      },
      createdAt: "2026-04-25T12:34:56.000Z"
    }
  }
```

```
STEP 6: CLIENT SIDE - Process Response
───────────────────────────────────────
File: client/src/App.jsx

Code:
  try {
    const result = await createUser({...});
    
    // Store user info in React state
    setState({
      currentUser: result.user,
      isLoggedIn: true,
      userID: result.user._id
    });
    
    // Connect to Socket.io
    socket.connect();
    socket.emit('register-dashboard', {
      userId: result.user._id,
      role: result.user.role
    });
    
    // Navigate to dashboard
    navigate('/dashboard');
    
  } catch (error) {
    handleError(error);
  }
```

```
STEP 7: Socket.io Connection
──────────────────────────────
File: client/src/socket.js + server/src/socket/socketHub.js

Client Code:
  socket.connect();
  socket.emit('register-dashboard', {
    userId: '6706c4f8a1b2c3d4e5f6g7h8',
    role: 'volunteer'
  });

Server Code (socketHub.js):
  io.on("connection", (socket) => {
    socket.on("register-dashboard", ({ userId, role } = {}) => {
      // Store mapping
      connectedUsers.set('6706c4f8a1b2c3d4e5f6g7h8', socket.id);
      socket.data.userId = '6706c4f8a1b2c3d4e5f6g7h8';
      socket.data.role = 'volunteer';
      
      if (role === 'volunteer') {
        socket.join('rescuers');  // Join broadcast room
      }
    });
  });

Result:
  ✓ User connected to Socket.io
  ✓ User joined 'rescuers' room
  ✓ Ready to receive emergency alerts
```

---

## EXECUTION PATH 3: Location Update

```
STEP 1: CLIENT SIDE - Location Change
──────────────────────────────────────
File: client/src/App.jsx

Trigger: 
  ├─ GPS/Geolocation API updates location
  └─ useEffect hook detects change

Code:
  useEffect(() => {
    const intervalId = setInterval(async () => {
      const { coords } = await navigator.geolocation.getCurrentPosition(...);
      
      if (userID && hasLocationChanged(coords)) {
        await updateUserLocation({
          userId: userID,
          longitude: coords.longitude,
          latitude: coords.latitude
        });
      }
    }, 30000);  // Every 30 seconds
    
    return () => clearInterval(intervalId);
  }, [userID]);
```

```
STEP 2: Axios Request
─────────────────────
URL: PATCH http://localhost:5000/api/users/{userId}/location

Headers:
  Content-Type: application/json

Body:
  {
    "longitude": 77.215,
    "latitude": 28.620
  }
```

```
STEP 3: Server Route Handler
─────────────────────────────
File: server/src/routes/userRoutes.js

Handler: PATCH /api/users/:id/location

Code:
  router.patch('/:id/location', async (req, res) => {
    const { id } = req.params;
    const { longitude, latitude } = req.body;
    
    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        $set: {
          location: {
            type: "Point",
            coordinates: [longitude, latitude]
          }
        }
      },
      { new: true }
    );
    
    res.json({ success: true, user: updatedUser });
  });
```

```
STEP 4: Database Update
─────────────────────────
MongoDB Update:

  Collection: users
  Filter: { _id: ObjectId("6706c4f8a1b2c3d4e5f6g7h8") }
  
  Update Operation:
    $set: {
      location: {
        type: "Point",
        coordinates: [77.215, 28.620]
      },
      updatedAt: Date.now()
    }
  
  Result: Document updated
```

```
STEP 5: Response & State Update
────────────────────────────────
Server Response:
  {
    success: true,
    user: {
      ...previousData,
      location: { coordinates: [77.215, 28.620] },
      updatedAt: "2026-04-25T12:45:00.000Z"
    }
  }

Client Updates State:
  setState(prevState => ({
    ...prevState,
    currentUser: response.user
  }));
```

---

## EXECUTION PATH 4: User Login

```
STEP 1: CLIENT SIDE - Phone Entry
──────────────────────────────────
File: client/src/App.jsx

User enters phone: "9876543210"
Clicks "Login"
```

```
STEP 2: Axios Request
─────────────────────
Function: loginUser({ phone })

POST http://localhost:5000/api/users/login

Body:
  {
    "phone": "9876543210"
  }
```

```
STEP 3: Server Route Handler
─────────────────────────────
File: server/src/routes/userRoutes.js

Handler: POST /api/users/login

Code:
  router.post('/login', async (req, res) => {
    const { phone } = req.body;
    
    const user = await User.findOne({ phone });
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    // Demo: No real password verification
    res.json({
      success: true,
      user: user
    });
  });
```

```
STEP 4: Database Query
──────────────────────
MongoDB Query:

  Collection: users
  Filter: { phone: "9876543210" }
  
  Result:
    {
      _id: ObjectId(...),
      name: "Alice Johnson",
      phone: "9876543210",
      role: "volunteer",
      location: {...}
    }
```

```
STEP 5: Client Response Processing
────────────────────────────────────
Code:
  const result = await loginUser({ phone });
  
  setState({
    currentUser: result.user,
    isLoggedIn: true,
    userID: result.user._id
  });
  
  socket.connect();
  socket.emit('register-dashboard', {
    userId: result.user._id,
    role: result.user.role
  });
  
  navigate('/dashboard');
```

---

## Data Flow Diagram (In Text Form)

```
┌─────────────────────────────────────────────────────────────────┐
│                     MAIN APPLICATION FLOW                       │
└─────────────────────────────────────────────────────────────────┘

INITIALIZATION:
┌─────────────┐
│ main.jsx    │ → Mounts React App to DOM
├─────────────┤
│ App.jsx     │ → Main component loads
├─────────────┤
│ socket.js   │ → Socket.io client instance created (not connected yet)
├─────────────┤
│ Show UI     │ → User sees login/registration form
└─────────────┘


USER LOGIN/REGISTRATION:
┌──────────────┐
│ User Action  │ → Click "Login" or "Register"
├──────────────┤
│ Axios Call   │ → POST /api/users/login or POST /api/users
├──────────────┤
│ Server       │ → Query MongoDB, find or create user
├──────────────┤
│ Response     │ → Send user object back
├──────────────┤
│ Client State │ → Update currentUser, isLoggedIn = true
├──────────────┤
│ Socket Emit  │ → socket.emit('register-dashboard', {userId, role})
├──────────────┤
│ Server       │ → Add to connectedUsers map, join room
├──────────────┤
│ Dashboard    │ → Navigate to /dashboard
└──────────────┘


EMERGENCY SOS REQUEST:
┌──────────────────┐
│ User clicks SOS  │ → Get location, victimID
├──────────────────┤
│ Axios POST       │ → /api/emergencies/request-help
├──────────────────┤
│ Server Handler   │ → Create Emergency document
├──────────────────┤
│ Geospatial Query │ → Find volunteers within 5km
├──────────────────┤
│ Get Volunteers   │ → Array of nearby users
├──────────────────┤
│ Loop & Emit      │ → For each volunteer:
│                  │    ├─ Look up socketId
│                  │    ├─ io.to(socketId).emit('emergency-alert', {...})
│                  │    └─ emittedCount++
├──────────────────┤
│ Return Response  │ → { emergency, emittedCount, volunteers }
├──────────────────┤
│ Client Receives  │ → Show "Alert sent to X volunteers!"
├──────────────────┤
│ Volunteer Socket │ → Receives 'emergency-alert' event
├──────────────────┤
│ Volunteer UI     │ → Shows emergency, plays sound, notification
└──────────────────┘


LOCATION UPDATE:
┌──────────────────┐
│ GPS Updates      │ → navigator.geolocation.getCurrentPosition()
├──────────────────┤
│ Check Change     │ → Compare with previous location
├──────────────────┤
│ Axios PATCH      │ → /api/users/{userId}/location
├──────────────────┤
│ Server Update    │ → Update User.location in MongoDB
├──────────────────┤
│ Response         │ → Updated user object
├──────────────────┤
│ Client Updates   │ → setState(currentUser with new location)
└──────────────────┘


DISCONNECT:
┌──────────────────┐
│ User closes app  │ → Browser tab closes
├──────────────────┤
│ Socket disconn.  │ → 'disconnect' event
├──────────────────┤
│ Server Handler   │ → connectedUsers.delete(userId)
├──────────────────┤
│ No more alerts   │ → User won't receive future emergency alerts
└──────────────────┘
```

---

## Key Execution Characteristics

### 1. Asynchronous Operations
```
- All HTTP requests: async/await
- All database operations: async/await
- Socket events: event-driven (non-blocking)
```

### 2. Error Handling Flow
```
Client Try/Catch:
  try {
    await apiCall();
  } catch (error) {
    if (error.response?.status === 404) { /* Not found */ }
    if (error.response?.status === 409) { /* Conflict */ }
    if (error.message === 'Network Error') { /* Offline */ }
  }

Server Error Middleware:
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message });
  });
```

### 3. State Management Flow
```
React Component State:
  {
    currentUser: { _id, name, phone, role, location },
    isLoggedIn: boolean,
    userID: string,
    activeEmergency: { id, location, distance },
    emergencies: [],
    volunteers: []
  }

State Updates:
  setState(newState) → React re-renders → UI updates → User sees changes
```

### 4. Socket.io Connection Lifecycle
```
1. Socket created: io() instance (no connection yet)
2. User logs in: socket.connect()
3. Connected: 'connection' event fires on server
4. Register: client emits 'register-dashboard'
5. Server stores mapping: userId → socketId
6. Listen: socket listens for 'emergency-alert'
7. Disconnect: socket.disconnect() or browser closes
8. Cleanup: server removes userId from map
```

---

This execution path documentation allows AI systems like DeepSeek to understand exactly what happens at each stage of your application.
