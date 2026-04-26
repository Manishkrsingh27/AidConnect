# AidConnect Application Code Flow Documentation

## Project Overview
AidConnect is a **Local Community Assistance Platform** built with:
- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Node.js + Express
- **Database**: MongoDB with Geospatial Indexes
- **Real-time Communication**: Socket.io

---

## Architecture Layers

### 1. CLIENT LAYER (React)
**Location**: `client/src/`

#### Main Entry Point
- `main.jsx`: Initializes React app, mounts `<App />` to DOM root

#### App Component (`App.jsx`)
- Imports UI components and API functions
- Uses Socket.io for real-time events
- Manages main application state and navigation
- Handles user interactions (login, create account, SOS request)

#### Key Client Features
- **Navigation**: Home, About, How It Works, Live Tracking, Features, Contact
- **Stats Display**: Active Volunteers (2500+), Requests Helped (1200+), Success Rate (98%)
- **Features**: Quick Response, Nearby Volunteers, Safe & Secure, Real-time Updates

---

## 2. API LAYER (Axios HTTP Requests)

### API File: `client/src/api/aidConnectApi.js`

#### Available API Functions

```
1. getHealth()
   - Endpoint: GET /api/health
   - Purpose: Server health check
   - Returns: Health status

2. getUsers()
   - Endpoint: GET /api/users
   - Purpose: Fetch all users
   - Returns: Array of user objects

3. loginUser({ phone })
   - Endpoint: POST /api/users/login
   - Purpose: User authentication
   - Params: { phone }
   - Returns: User object with auth token

4. createUser({ name, phone, role, longitude, latitude })
   - Endpoint: POST /api/users
   - Purpose: Register new user
   - Params: { name, phone, role, longitude, latitude }
   - Roles: 'victim', 'volunteer', 'rescuer', 'admin'
   - Returns: Created user object

5. updateUserLocation({ userId, longitude, latitude })
   - Endpoint: PATCH /api/users/{userId}/location
   - Purpose: Update user's real-time location
   - Params: { userId, longitude, latitude }
   - Returns: Updated user object

6. requestEmergency({ victimID, longitude, latitude })
   - Endpoint: POST /api/emergencies/request-help
   - Purpose: Send emergency SOS request
   - Params: { victimID, longitude, latitude }
   - Returns: Emergency object + triggers Socket.io alert

7. getEmergencies()
   - Endpoint: GET /api/emergencies
   - Purpose: Fetch all emergencies
   - Returns: Array of emergency objects
```

---

## 3. SOCKET.IO REAL-TIME LAYER

### Client Socket Configuration: `client/src/socket.js`
```javascript
export const socket = io(VITE_API_URL || "http://localhost:5000", {
  autoConnect: false
});
```

### Server Socket Handlers: `server/src/socket/socketHub.js`

#### Data Structure: `connectedUsers` Map
- Key: `userId` (string)
- Value: `socketId` (unique socket connection ID)
- Purpose: Track which Socket.io connections belong to which users

#### Socket Events

##### 1. Connection Event
```
io.on("connection", (socket) => {
  // Handle new socket connection
})
```

##### 2. Register Dashboard Event
```
socket.on("register-dashboard", ({ userId, role } = {}) => {
  - Stores userId → socketId mapping
  - Assigns user to room based on role:
    * Role "rescuer" or "volunteer" → joins "rescuers" room
    * Role "admin" → joins "admins" room
})
```

##### 3. Register User Event
```
socket.on("register-user", (userId) => {
  - Simple userId registration without room assignment
})
```

##### 4. Disconnect Event
```
socket.on("disconnect", () => {
  - Removes userId from connectedUsers map
  - User no longer receives alerts
})
```

#### Critical Function: `emitToNearbyVolunteers(io, volunteers, eventName, payloadBuilder)`
```
Purpose: Send emergency alerts to nearby volunteers
Input:
  - io: Socket.io server instance
  - volunteers: Array of volunteer objects with _id
  - eventName: Event name to emit (e.g., 'emergency-alert')
  - payloadBuilder: Function to customize alert payload per volunteer

Process:
  1. For each volunteer in the array:
  2. Look up volunteer's socketId in connectedUsers map
  3. If connected, emit event to that specific socketId
  4. Track emittedCount

Output: Number of volunteers who received alert
```

---

## 4. SERVER LAYER (Express)

### Main Server File: `server/src/server.js`

#### Server Setup
```
- Port: 5000 (default)
- HTTP Server: Node.js http module
- Socket.io: Server configured with CORS
- CORS Origins: [VITE_API_URL, "http://localhost:5173", "http://localhost:5174"]
- Database: MongoDB (via ./config/db.js)
```

#### Express Middleware
```javascript
app.use(cors({...}));           // Cross-Origin Resource Sharing
app.use(express.json());         // JSON body parser
```

#### Socket.io Middleware
```javascript
app.set("io", io);              // Make io instance available to routes
```

#### API Routes

```
GET  /                          → "AidConnect API is running"
GET  /api/health                → Health check route
POST /api/users/login           → User login
POST /api/users                 → Create user
GET  /api/users                 → Get all users
PATCH /api/users/:id/location   → Update location
POST /api/emergencies/request-help → Create emergency SOS
GET  /api/emergencies           → Get emergencies
POST /api/reports               → Create report
PATCH /api/reports/:id          → Update report
```

---

## 5. DATABASE LAYER (MongoDB)

### Database File: `server/src/config/db.js`
- Connection string: `MONGODB_URI` environment variable
- Purpose: Connect to MongoDB instance

### Data Models: `server/src/models/`

#### User Model (`User.js`)
```
Fields:
- _id: ObjectId
- name: string
- phone: string (unique)
- role: enum ['victim', 'volunteer', 'rescuer', 'admin']
- location: {
    type: "Point",
    coordinates: [longitude, latitude]
  }
- createdAt: timestamp
- updatedAt: timestamp

Indexes:
- Geospatial: 2dsphere index on location field
  (enables 5km radius queries)
```

#### Emergency Model (`Emergency.js`)
```
Fields:
- _id: ObjectId
- victimID: reference to User
- location: {
    type: "Point",
    coordinates: [longitude, latitude]
  }
- status: enum ['pending', 'assigned', 'completed', 'cancelled']
- createdAt: timestamp
- updatedAt: timestamp
```

#### Report Model (`Report.js`)
```
Fields:
- _id: ObjectId
- emergencyID: reference to Emergency
- volunteerID: reference to User
- status: enum ['open', 'in-progress', 'resolved']
- createdAt: timestamp
- updatedAt: timestamp
```

---

## 6. ROUTE HANDLERS

### Emergency Routes: `server/src/routes/emergencyRoutes.js`
**Main Logic for Emergency SOS Flow**

```
POST /api/emergencies/request-help
  Input: { victimID, longitude, latitude }
  
  Steps:
  1. Create Emergency document in MongoDB
  2. Execute Geospatial Query:
     - Find Users with role 'volunteer' or 'rescuer'
     - Within 5km radius of emergency location
     - Sort by distance (nearest first)
  3. Get list of nearby volunteers
  4. Call emitToNearbyVolunteers() via Socket.io
     - Event: 'emergency-alert'
     - Payload: Emergency details + distance info
  5. Return { emergency, emittedCount, volunteers }
```

### User Routes: `server/src/routes/userRoutes.js`
- User login/creation
- Location updates
- Profile management

### Health Routes: `server/src/routes/healthRoutes.js`
- Server health check
- Database connectivity check

### Report Routes: `server/src/routes/reportRoutes.js`
- Create incident reports
- Update report status

---

## 7. UTILITIES

### Geospatial Utilities: `server/src/utils/geo.js`
**Purpose**: Handle geographic calculations
- Coordinate validation
- Distance calculations
- Radius query builders

---

## MAIN CODE FLOW SEQUENCE

### Flow 1: User Registration
```
1. User fills form (name, phone, role, location)
2. Client calls createUser() API
3. Sends POST /api/users with user data
4. Server route handler validates & creates User document
5. Server stores location with geospatial coordinates
6. Returns created user to client
7. Client updates state & redirects to dashboard
```

### Flow 2: Emergency SOS Request
```
1. User clicks "Send SOS" button
2. Client captures current location (longitude, latitude)
3. Client calls requestEmergency({ victimID, longitude, latitude })
4. Sends POST /api/emergencies/request-help
5. Server creates Emergency document
6. Server executes MongoDB geospatial query:
   - Query: Find volunteers/rescuers within 5km
   - Result: Array of nearby volunteer objects
7. Server calls emitToNearbyVolunteers(io, volunteers, 'emergency-alert', payload)
8. Socket.io:
   - For each volunteer in array:
   - Look up their socketId from connectedUsers map
   - If connected: emit 'emergency-alert' to that socket
   - Volunteer browser receives real-time notification
9. Server returns { emergency, emittedCount }
10. Client shows "Alert sent to X volunteers"
```

### Flow 3: Real-time Socket Connection
```
1. User opens app
2. socket.io client connects to server
3. Client emits "register-dashboard" event with { userId, role }
4. Server's socketHub registers connection:
   - Stores userId → socketId mapping
   - Adds socket to appropriate room ('rescuers' or 'admins')
5. Socket listens for incoming events:
   - 'emergency-alert': Volunteer sees new emergency
   - Payload: victimLocation, victimPhone, emergencyDetails
6. When volunteer closes app:
   - Socket emits 'disconnect' event
   - Server removes userId from connectedUsers
   - Volunteer no longer receives alerts
```

### Flow 4: Location Update
```
1. User location changes (via GPS tracking)
2. Client calls updateUserLocation({ userId, longitude, latitude })
3. Sends PATCH /api/users/{userId}/location
4. Server updates User document with new location
5. Returns updated user object
6. Client updates state for next emergency query
```

---

## KEY FEATURES EXPLAINED

### 1. Geospatial Query (5km Radius)
```javascript
// MongoDB query structure
User.find({
  location: {
    $near: {
      $geometry: {
        type: "Point",
        coordinates: [emergencyLng, emergencyLat]
      },
      $maxDistance: 5000  // 5km in meters
    }
  },
  role: { $in: ['volunteer', 'rescuer'] }
})
```
- Uses MongoDB's 2dsphere index
- Returns volunteers sorted by distance
- Very efficient for location-based queries

### 2. Real-time Socket Alerts (No Polling)
```javascript
// Instead of client continuously asking "Any new emergencies?"
// Server pushes directly to client:
io.to(socketId).emit('emergency-alert', {...})
```
- Instant notification delivery
- Reduces server load
- Better user experience

### 3. Role-Based Room Assignment
```javascript
// Volunteers only hear about emergencies
socket.join('rescuers')  // Joins 'rescuers' room

// Admins get their own notifications
socket.join('admins')    // Joins 'admins' room
```
- Broadcast to specific user groups
- Eliminates irrelevant notifications

---

## Data Flow Summary (High Level)

```
┌─────────────┐
│ React App   │
│ (Client)    │
└──────┬──────┘
       │
       ├─ HTTP Requests (Axios)
       │  └─ /api/users/login
       │  └─ /api/users (create/get)
       │  └─ /api/emergencies/request-help
       │
       └─ WebSocket (Socket.io)
          └─ register-dashboard event
          └─ listen for 'emergency-alert'
                   ↓
          ┌─────────────────────┐
          │  Express Server     │
          │  (Node.js Backend)  │
          └────────┬────────────┘
                   │
                   ├─ Validate request
                   ├─ Execute MongoDB query
                   ├─ For emergencies: Geospatial search
                   │  (find nearby volunteers in 5km)
                   │
                   └─ Socket.io emission
                      └─ Emit to specific connected users
                                ↓
          ┌──────────────────────────┐
          │  MongoDB Database        │
          │  (User, Emergency, Report)│
          │  (Geospatial Indexes)    │
          └──────────────────────────┘
```

---

## Environment Variables Required

### Client (`.env`)
```
VITE_API_URL=http://localhost:5000
```

### Server (`.env`)
```
MONGODB_URI=mongodb://localhost:27017/aidconnect
CLIENT_URL=http://localhost:5173
PORT=5000
```

---

## Deployment Architecture Notes

1. **Scalability**: Socket.io with Redis adapter for multi-server setup
2. **Database**: MongoDB Atlas for cloud hosting
3. **Frontend**: Deploy to Vercel/Netlify
4. **Backend**: Deploy to Heroku/Railway/AWS
5. **Socket.io Rooms**: Use for broadcast-based notifications

---

## Performance Considerations

1. **Geospatial Indexing**: 2dsphere index makes location queries O(log n)
2. **Socket Connection Pool**: 1 socket per user, not per browser tab
3. **API Response Caching**: Consider caching user/volunteer list
4. **Database Query Optimization**: Limit volunteer results to top 20
5. **Real-time Alerts**: Direct socket emission beats polling by 100x

---

## Security Notes

1. **Phone-based Login**: Demo uses phone for authentication
2. **Role-based Access**: Volunteers vs Admin rooms separated
3. **CORS Configuration**: Whitelist allowed origins
4. **Location Privacy**: Ensure GDPR compliance for location data
5. **Rate Limiting**: Limit emergency requests per user

---

## Testing Entry Points

```
1. Server Health: GET /api/health
2. Create Test User: POST /api/users
3. Login: POST /api/users/login
4. Request Emergency: POST /api/emergencies/request-help
5. Socket Connection: ws://localhost:5000
```

---

This documentation provides a complete understanding of your application's architecture and data flow for AI analysis.
