import {
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Radio,
  ShieldCheck,
  Siren,
  UserPlus,
  Users,
  X,
  Zap
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  createUser,
  getEmergencies,
  getHealth,
  loginUser,
  requestEmergency,
  updateUserLocation
} from "./api/aidConnectApi";
import ReportPage from "./components/ReportPage";
import ThemeToggle from "./components/ThemeToggle";
import { socket } from "./socket";

const fallbackLocation = { longitude: 77.209, latitude: 28.6139 };
const SUPPORT_PHONE = "7033130273";
const SUPPORT_PHONE_DISPLAY = "+91 70331 30273";
const SUPPORT_PHONE_E164 = `+91${SUPPORT_PHONE}`;
const WHATSAPP_LINK = `https://wa.me/91${SUPPORT_PHONE}`;
const navItems = ["Home", "About", "How It Works", "Dashboard", "Live Tracking", "Features", "Contact"];

const stats = [
  { value: "2500+", label: "Active Volunteers", icon: Users, bg: "bg-emerald-50", color: "text-emerald-500" },
  { value: "1200+", label: "Requests Helped", icon: ClipboardList, bg: "bg-blue-50", color: "text-blue-600" },
  { value: "98%", label: "Success Rate", icon: HeartHandshake, bg: "bg-rose-50", color: "text-rose-500" }
];

const features = [
  { title: "Quick Response", text: "SOS reaches nearby online volunteers instantly.", icon: Zap, bg: "bg-blue-600" },
  { title: "Nearby Volunteers", text: "MongoDB geospatial query finds helpers within 5km.", icon: MapPin, bg: "bg-emerald-500" },
  { title: "Safe & Secure", text: "Phone-based demo login and verified user roles.", icon: ShieldCheck, bg: "bg-rose-500" },
  { title: "Real-time Updates", text: "Socket.io pushes live SOS alerts without polling.", icon: MessageCircle, bg: "bg-blue-600" }
];

function sectionId(label) {
  return label.toLowerCase().replaceAll(" ", "-");
}

function Logo() {
  return (
    <a href="#home" className="flex items-center gap-3">
      <span className="relative grid h-11 w-11 place-items-center rounded-full border-2 border-blue-600 text-blue-600">
        <HeartHandshake size={26} strokeWidth={2.4} />
        <span className="absolute -right-1 top-0 h-3 w-3 rounded-full bg-emerald-400" />
      </span>
      <span className="text-2xl font-black">
        <span className="text-blue-600">Aid</span>
        <span className="text-emerald-500">Connect</span>
      </span>
    </a>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
      <div className="w-full max-w-md rounded-lg bg-white dark:bg-slate-800 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-950 dark:text-white">{title}</h2>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Close modal">
            <X size={20} className="dark:text-slate-300" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Navbar({ currentUser, onLogin, onSignup, onLogout }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-slate-950/95 shadow-sm backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 lg:px-8">
        <Logo />
        <div className="hidden items-center gap-8 text-sm font-semibold tracking-wide text-slate-300 md:flex">
          {navItems.map((item) => (
            <a
              key={item}
              href={`#${sectionId(item)}`}
              className="rounded-full px-3 py-2 transition-colors duration-200 hover:bg-slate-800 hover:text-white"
            >
              {item}
            </a>
          ))}
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <ThemeToggle />
          {currentUser ? (
            <>
              <span className="rounded-full bg-slate-800/80 px-4 py-2 text-sm font-semibold text-slate-200 ring-1 ring-slate-700">
                {currentUser.name} ({currentUser.role})
              </span>
              <button
                onClick={onLogout}
                className="h-11 rounded-full border border-slate-700 bg-slate-900 px-5 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={onLogin}
                className="h-11 rounded-full border border-slate-700 bg-slate-900 px-6 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              >
                Login
              </button>
              <button
                onClick={onSignup}
                className="h-11 rounded-full bg-blue-600 px-6 font-semibold text-white shadow-[0_12px_30px_rgba(37,99,235,0.24)] transition hover:bg-blue-500"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button
            onClick={() => setIsMenuOpen((value) => !value)}
            className="grid h-11 w-11 place-items-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </div>
      </nav>
      {isMenuOpen && (
        <div className="border-t border-slate-800/70 bg-slate-950/95 px-5 py-4 md:hidden">
          <div className="flex flex-col gap-2 font-semibold text-slate-300">
            {navItems.map((item) => (
              <a
                key={item}
                href={`#${sectionId(item)}`}
                onClick={() => setIsMenuOpen(false)}
                className="rounded-2xl px-4 py-3 transition hover:bg-slate-800 hover:text-white"
              >
                {item}
              </a>
            ))}
            {!currentUser && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={onLogin}
                  className="h-11 rounded-full border border-slate-700 bg-slate-900 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
                >
                  Login
                </button>
                <button
                  onClick={onSignup}
                  className="h-11 rounded-full bg-blue-600 font-semibold text-white transition hover:bg-blue-500"
                >
                  Sign Up
                </button>
              </div>
            )}
            {currentUser && (
              <button
                onClick={onLogout}
                className="h-11 rounded-full border border-slate-700 bg-slate-900 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function HeroArt() {
  return (
    <div className="relative mx-auto aspect-[1.38] w-full max-w-[680px] animate-float">
      <div className="absolute inset-x-[6%] top-[5%] h-[80%] rounded-[38%_42%_35%_40%] bg-blue-100/80" />
      <div className="absolute left-[12%] top-[24%] h-[32%] w-[8%] rounded-t-3xl bg-blue-200/75" />
      <div className="absolute left-[24%] top-[15%] h-[46%] w-[10%] rounded-t-3xl bg-blue-200/55" />
      <div className="absolute right-[14%] top-[22%] h-[38%] w-[10%] rounded-t-3xl bg-blue-200/75" />
      <div className="absolute left-[18%] top-[60%] h-[18%] w-[22%] -rotate-12 rounded-lg bg-slate-500/30" />
      <div className="absolute right-[2%] top-[49%] h-[17%] w-[20%] rounded-md bg-blue-200">
        <div className="absolute right-[14%] top-[14%] text-4xl font-black text-red-500">+</div>
        <div className="absolute -bottom-5 left-[18%] h-10 w-10 rounded-full border-8 border-slate-600 bg-white" />
        <div className="absolute -bottom-5 right-[10%] h-10 w-10 rounded-full border-8 border-slate-600 bg-white" />
      </div>
      <div className="absolute bottom-[14%] left-[35%] h-[28%] w-[28%] rounded-full bg-orange-100" />
      <div className="absolute bottom-[39%] left-[43%] h-[12%] w-[10%] rounded-full bg-orange-200" />
      <div className="absolute bottom-[18%] left-[32%] h-[22%] w-[34%] rounded-[45%] bg-slate-800" />
      <div className="absolute bottom-[43%] left-[40%] h-[20%] w-[12%] rounded-lg bg-red-500" />
      <div className="absolute bottom-[47%] left-[45%] h-[19%] w-[5%] rotate-12 rounded-full bg-white" />
      <div className="absolute bottom-[25%] left-[18%] h-[27%] w-[12%] -rotate-12 rounded-t-full bg-emerald-400" />
      <div className="absolute bottom-[43%] left-[22%] h-[12%] w-[10%] rounded-full bg-orange-200" />
      <div className="absolute bottom-[20%] left-[20%] h-[14%] w-[20%] -rotate-12 rounded-full bg-slate-700" />
      <div className="absolute bottom-[49%] left-[29%] h-[7%] w-[18%] rotate-12 rounded-full bg-orange-200" />
      <div className="absolute bottom-[30%] right-[23%] h-[31%] w-[14%] rotate-12 rounded-t-full bg-blue-600" />
      <div className="absolute bottom-[53%] right-[28%] h-[12%] w-[10%] rounded-full bg-orange-200" />
      <div className="absolute bottom-[21%] right-[20%] h-[19%] w-[12%] rotate-12 rounded-full bg-slate-800" />
      <div className="absolute bottom-[48%] right-[32%] h-[7%] w-[18%] -rotate-12 rounded-full bg-orange-200" />
      <HeartHandshake className="absolute bottom-[51%] right-[28%] text-white" size={28} />
      <div className="absolute bottom-[31%] right-[5%] h-[22%] w-[7%] rounded-t-full bg-orange-500" />
      <div className="absolute bottom-[54%] right-[6%] h-[8%] w-[7%] rounded-full bg-orange-200" />
      <div className="absolute bottom-[24%] right-[8%] h-[15%] w-[5%] rounded-full bg-slate-700" />
      <div className="absolute bottom-[39%] right-[1%] h-[7%] w-[10%] rotate-12 rounded-full bg-orange-200" />
    </div>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }) {
  return (
    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 h-12 w-full rounded-md border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white px-4 font-semibold outline-none transition focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/30"
      />
    </label>
  );
}

function App() {
  const [health, setHealth] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [victim, setVictim] = useState(null);
  const [volunteer, setVolunteer] = useState(null);
  const [sosStatus, setSosStatus] = useState("Ready for demo.");
  const [volunteerStatus, setVolunteerStatus] = useState("Volunteer socket is offline.");
  const [alerts, setAlerts] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [modal, setModal] = useState(null);
  const [authMessage, setAuthMessage] = useState("");
  const [contactStatus, setContactStatus] = useState("");
  const [aiDraft, setAiDraft] = useState("");
  const [aiStep, setAiStep] = useState(0);
  const [aiTransferReady, setAiTransferReady] = useState(false);
  const [aiSummary, setAiSummary] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [expandedCards, setExpandedCards] = useState({});
  const lastTapRef = useRef({});
  const [aiSession, setAiSession] = useState({
    name: "",
    issue: "",
    preferredMode: ""
  });
  const [aiMessages, setAiMessages] = useState([
    {
      role: "assistant",
      text: "Namaste, main AidConnect AI assistant hoon. Volunteer connect karne se pehle basic details le leta hoon. Aapka naam kya hai?"
    }
  ]);
  const [loginForm, setLoginForm] = useState({ phone: "9000000002" });
  const [signupForm, setSignupForm] = useState({ name: "", phone: "", role: "volunteer" });
  const [contactForm, setContactForm] = useState({ name: "", phone: "", message: "" });

  const demoLocation = useMemo(() => fallbackLocation, []);

  useEffect(() => {
    refreshDashboard();
    const savedUser = localStorage.getItem("aidconnectCurrentUser");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setCurrentUser(parsedUser);
      if (parsedUser.role === "volunteer") setVolunteer(parsedUser);
      if (parsedUser.role === "civilian") setVictim(parsedUser);
    }
  }, []);

  useEffect(() => {
    if (!volunteer?._id) return undefined;

    socket.connect();
    socket.emit("register-user", volunteer._id);
    setVolunteerStatus("Volunteer is online and listening for nearby SOS alerts.");

    const handleSos = (payload) => {
      setAlerts((current) => [payload, ...current].slice(0, 5));
      setVolunteerStatus(`New SOS received ${payload.distanceKm} km away.`);
    };

    socket.on("nearby-sos", handleSos);

    return () => {
      socket.off("nearby-sos", handleSos);
      socket.disconnect();
    };
  }, [volunteer]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  async function refreshDashboard() {
    try {
      const [healthData] = await Promise.all([getHealth(), getEmergencies()]);
      setHealth(healthData);
    } catch {
      setHealth({ api: "offline", database: "unknown" });
    }
  }

  function saveCurrentUser(user) {
    setCurrentUser(user);
    localStorage.setItem("aidconnectCurrentUser", JSON.stringify(user));
    if (user.role === "volunteer") setVolunteer(user);
    if (user.role === "civilian") setVictim(user);
  }

  function handleLogout() {
    localStorage.removeItem("aidconnectCurrentUser");
    setCurrentUser(null);
    setVolunteer(null);
    setVolunteerStatus("Volunteer socket is offline.");
    socket.disconnect();
  }

  async function handleLogin(event) {
    event.preventDefault();
    setAuthMessage("Logging in...");
    try {
      const response = await loginUser({ phone: loginForm.phone });
      saveCurrentUser(response.user);
      setAuthMessage(response.message);
      setModal(null);
    } catch (error) {
      setAuthMessage(error.response?.data?.message || "Login failed.");
    }
  }

  async function handleSignup(event) {
    event.preventDefault();
    setAuthMessage("Creating account...");
    try {
      const user = await createUser({
        ...signupForm,
        longitude: demoLocation.longitude,
        latitude: demoLocation.latitude
      });
      saveCurrentUser(user);
      setAuthMessage("Signup successful.");
      setModal(null);
    } catch (error) {
      const fallbackMessage = "Signup failed. Backend se connection check karo (port 5000) aur page refresh karo.";
      setAuthMessage(error.response?.data?.message || fallbackMessage);
    }
  }

  async function setupDemoUsers() {
    setSosStatus("Creating demo civilian and volunteer...");
    try {
      const civilianData = await createUser({
        name: "Demo Civilian",
        phone: "9000000001",
        role: "civilian",
        longitude: demoLocation.longitude,
        latitude: demoLocation.latitude
      });
      const volunteerData = await createUser({
        name: "Demo Volunteer",
        phone: "9000000002",
        role: "volunteer",
        longitude: demoLocation.longitude + 0.01,
        latitude: demoLocation.latitude + 0.01
      });

      setVictim(civilianData);
      setVolunteer(volunteerData);
      saveCurrentUser(volunteerData);
      setSosStatus("Demo users are ready. Click Request Help to broadcast SOS.");
      await refreshDashboard();
    } catch (error) {
      setSosStatus(error.response?.data?.message || "Could not create demo users.");
    }
  }

  function getBrowserLocation() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(demoLocation);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({ longitude: coords.longitude, latitude: coords.latitude }),
        () => resolve(demoLocation),
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  async function handleRequestHelp() {
    setIsSending(true);
    try {
      const activeVictim = victim || (await createUser({
        name: "Demo Civilian",
        phone: "9000000001",
        role: "civilian",
        longitude: demoLocation.longitude,
        latitude: demoLocation.latitude
      }));

      setVictim(activeVictim);
      const location = await getBrowserLocation();
      await updateUserLocation({ userId: activeVictim._id, ...location });
      const response = await requestEmergency({ victimID: activeVictim._id, ...location });

      setSosStatus(`SOS created. Nearby volunteers found: ${response.nearbyVolunteers}. Online notified: ${response.notifiedVolunteers}.`);
      await refreshDashboard();
    } catch (error) {
      setSosStatus(error.response?.data?.message || "SOS failed. Check backend and MongoDB.");
    } finally {
      setIsSending(false);
    }
  }

  function handleContact(event) {
    event.preventDefault();
    setContactStatus(`Thanks ${contactForm.name || "friend"}, your message is saved for demo review.`);
    setContactForm({ name: "", phone: "", message: "" });
  }

  function toggleCard(cardId) {
    setExpandedCards((current) => ({
      ...current,
      [cardId]: !current[cardId]
    }));
  }

  function handleCardTap(cardId) {
    const now = Date.now();
    const lastTap = lastTapRef.current[cardId] || 0;
    if (now - lastTap < 320) {
      toggleCard(cardId);
      lastTapRef.current[cardId] = 0;
      return;
    }
    lastTapRef.current[cardId] = now;
  }

  const dashboardCards = [
    {
      label: "Logged In User",
      value: currentUser ? currentUser.name : "Guest",
      tone: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
    },
    {
      label: "Current Role",
      value: currentUser ? currentUser.role : "Not logged in",
      tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
    },
    {
      label: "Live Alerts",
      value: `${alerts.length} active`,
      tone: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
    }
  ];
  const dashboardTrends = [
    { label: "Response Efficiency", value: 92, color: "bg-blue-600" },
    { label: "Volunteer Availability", value: volunteer ? 86 : 63, color: "bg-emerald-500" },
    { label: "Critical Escalation Resolved", value: 78, color: "bg-rose-500" }
  ];
  const dashboardSosRows = alerts.length === 0
    ? [
      { id: "DEMO-101", distanceKm: "1.8", status: "received", source: "auto-demo" },
      { id: "DEMO-097", distanceKm: "2.3", status: "assigned", source: "geo-query" },
      { id: "DEMO-089", distanceKm: "0.9", status: "resolved", source: "manual" }
    ]
    : alerts.map((alert) => ({
      id: alert.emergencyId,
      distanceKm: alert.distanceKm,
      status: "received",
      source: "live-socket"
    }));
  const dashboardVolunteerRows = [
    {
      name: volunteer?.name || "Demo Volunteer",
      role: volunteer?.role || "volunteer",
      channel: volunteer ? "Online" : "Offline",
      status: volunteer ? "Listening for SOS" : "Waiting for login"
    },
    {
      name: "Backup Volunteer",
      role: "volunteer",
      channel: "Online",
      status: "Nearby zone active"
    },
    {
      name: "Rescue Admin",
      role: "admin",
      channel: "Online",
      status: "Monitoring dashboard"
    }
  ];

  function aiWhatsAppLink(text) {
    return `${WHATSAPP_LINK}?text=${encodeURIComponent(text)}`;
  }

  function handleAiSubmit(event) {
    event.preventDefault();
    const trimmed = aiDraft.trim();
    if (!trimmed) return;

    setAiMessages((current) => [...current, { role: "user", text: trimmed }]);
    setAiDraft("");

    if (aiStep === 0) {
      setAiSession((current) => ({ ...current, name: trimmed }));
      setAiMessages((current) => [
        ...current,
        { role: "assistant", text: "Shukriya. Problem short me bataiye (call ya message ke through kis type ki help chahiye)." }
      ]);
      setAiStep(1);
      return;
    }

    if (aiStep === 1) {
      setAiSession((current) => ({ ...current, issue: trimmed }));
      setAiMessages((current) => [
        ...current,
        { role: "assistant", text: "Aapko volunteer se kaise connect karna hai? `call` ya `message` likhiye." }
      ]);
      setAiStep(2);
      return;
    }

    if (aiStep === 2) {
      const mode = trimmed.toLowerCase().includes("call") ? "call" : "message";
      const summary = {
        ...aiSession,
        preferredMode: mode
      };
      setAiSession(summary);
      setAiSummary(summary);
      setAiTransferReady(true);
      setAiMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: `Done ${summary.name || "friend"}. Basic details mil gayi. Ab main aapko volunteer team ko transfer kar raha hoon. Niche ${mode === "call" ? "Call Volunteer" : "WhatsApp Volunteer"} button use karke connect ho jaiye.`
        }
      ]);
      setAiStep(3);
    }
  }

  return (
    <div className="site-gradient min-h-screen bg-white dark:bg-slate-950 text-slate-950 dark:text-slate-100">
      <Navbar
        currentUser={currentUser}
        onLogin={() => { setAuthMessage(""); setModal("login"); }}
        onSignup={() => { setAuthMessage(""); setModal("signup"); }}
        onLogout={handleLogout}
      />

      <main id="home">
        <section className="section-animate mx-auto grid max-w-7xl scroll-mt-24 items-center gap-10 px-5 py-14 lg:grid-cols-[0.82fr_1.18fr] lg:px-8 lg:py-16">
          <div className="animate-slideUp">
            <span className="inline-flex rounded-full bg-emerald-50 dark:bg-emerald-900/30 px-4 py-2 text-sm font-extrabold text-emerald-600 dark:text-emerald-400">#StrongerTogether</span>
            <h1 className="mt-8 max-w-xl text-5xl font-black leading-[1.08] text-slate-950 dark:text-white sm:text-6xl lg:text-7xl">Help. Connect. Save Lives.</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-400">
              AidConnect connects people in need with nearby volunteers during emergencies. Together, we can build a safer, stronger community.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button onClick={handleRequestHelp} disabled={isSending} className="inline-flex h-14 items-center justify-center gap-2 rounded-md bg-blue-600 px-9 font-extrabold text-white shadow-[0_18px_34px_rgba(37,99,235,0.24)] transition hover:-translate-y-1 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70">
                {isSending ? "Sending SOS..." : "Request Help"}
                <AlertTriangle size={20} className="animate-pulseSoft" />
              </button>
              <button onClick={setupDemoUsers} className="inline-flex h-14 items-center justify-center gap-2 rounded-md border border-blue-500 px-9 font-extrabold text-blue-600 dark:text-blue-400 transition hover:-translate-y-1 hover:bg-blue-50 dark:hover:bg-blue-900/30">
                I Want to Help
                <HeartHandshake size={20} />
              </button>
            </div>
            <div className="mt-5 rounded-md border border-blue-100 dark:border-blue-900/50 bg-blue-50 dark:bg-blue-900/20 p-4 text-sm font-semibold text-blue-700 dark:text-blue-400">{sosStatus}</div>
            <div className="mt-9 grid max-w-xl grid-cols-1 gap-5 sm:grid-cols-3">
              {stats.map(({ value, label, icon: Icon, bg, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className={`grid h-11 w-11 place-items-center rounded-full ${bg} dark:bg-opacity-20 ${color} dark:opacity-80`}><Icon size={21} /></span>
                  <span><strong className="block text-xl font-black text-slate-950 dark:text-white">{value}</strong><span className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</span></span>
                </div>
              ))}
            </div>
          </div>
          <HeroArt />
        </section>

        <section id="about" className="section-animate mx-auto grid max-w-7xl scroll-mt-24 gap-8 px-5 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-blue-600 dark:text-blue-400">About</p>
            <h2 className="mt-3 text-4xl font-black dark:text-white">A local help network for urgent moments.</h2>
          </div>
          <p className="text-lg leading-8 text-slate-600 dark:text-slate-400">
            AidConnect is a MERN stack platform where civilians can request emergency help and nearby volunteers receive real-time alerts. It uses MongoDB geospatial indexing, Express APIs, React UI, and Socket.io live communication.
          </p>
        </section>

        <section id="how-it-works" className="section-animate bg-slate-50 dark:bg-slate-900 py-16">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="text-center">
              <p className="text-sm font-black uppercase tracking-wide text-blue-600 dark:text-blue-400">How It Works</p>
              <h2 className="mt-3 text-4xl font-black dark:text-white">From SOS to volunteer alert in seconds.</h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                ["1", "Request Help", "Civilian shares browser location using navigator.geolocation.", "Location attach hone ke baad SOS backend ko instantly push hota hai."],
                ["2", "Find Nearby", "Backend runs a 5km MongoDB $geoNear query.", "Nearest online helpers ko priority distance ke hisab se shortlist kiya jata hai."],
                ["3", "Notify Live", "Socket.io emits SOS only to connected nearby volunteers.", "Volunteer dashboard pe live alert card aur distance info turant update hoti hai."]
              ].map(([number, title, text, details]) => {
                const cardId = `how-${number}`;
                const isOpen = Boolean(expandedCards[cardId]);
                return (
                <article
                  key={title}
                  onDoubleClick={() => toggleCard(cardId)}
                  onTouchEnd={() => handleCardTap(cardId)}
                  className="card-animate cursor-pointer rounded-md border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-7 shadow-sm"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-blue-600 text-lg font-black text-white">{number}</span>
                  <h3 className="mt-5 text-xl font-black dark:text-white">{title}</h3>
                  <p className="mt-3 leading-7 text-slate-600 dark:text-slate-400">{text}</p>
                  <p className="mt-3 text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">Double tap to {isOpen ? "close" : "open"}</p>
                  {isOpen && <p className="mt-2 rounded-md bg-blue-50 dark:bg-blue-900/30 p-3 text-sm font-semibold text-blue-700 dark:text-blue-300">{details}</p>}
                </article>
              )})}
            </div>
          </div>
        </section>

        <section className="section-animate mx-auto grid max-w-7xl gap-5 px-5 py-14 lg:grid-cols-3 lg:px-8">
          <div
            onDoubleClick={() => toggleCard("status-system")}
            onTouchEnd={() => handleCardTap("status-system")}
            className="card-animate cursor-pointer rounded-md border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm"
          >
            <div className="flex items-center gap-3"><Radio className="text-blue-600 dark:text-blue-400" /><h2 className="text-xl font-black dark:text-white">System Status</h2></div>
            <div className="mt-5 space-y-3 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <p>API: {health?.api || "checking"}</p>
              <p>Database: {health?.database || "checking"}</p>
              <p>Socket: {socket.connected ? "connected" : "ready"}</p>
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">Double tap to {expandedCards["status-system"] ? "close" : "open"}</p>
            {expandedCards["status-system"] && (
              <p className="mt-2 rounded-md bg-blue-50 dark:bg-blue-900/30 p-3 text-sm font-semibold text-blue-700 dark:text-blue-300">
                API offline ho to backend `npm run dev` check karo. Database unknown ho to MongoDB service start karo.
              </p>
            )}
          </div>
          <div
            onDoubleClick={() => toggleCard("status-emergency")}
            onTouchEnd={() => handleCardTap("status-emergency")}
            className="card-animate cursor-pointer rounded-md border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm"
          >
            <div className="flex items-center gap-3"><Siren className="text-rose-500 dark:text-rose-400" /><h2 className="text-xl font-black dark:text-white">Emergency Demo</h2></div>
            <p className="mt-5 text-sm leading-6 text-slate-600 dark:text-slate-400">Create demo users first, then Request Help. Backend performs a 5km geospatial query and emits SOS to nearby online volunteers.</p>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">Double tap to {expandedCards["status-emergency"] ? "close" : "open"}</p>
            {expandedCards["status-emergency"] && (
              <p className="mt-2 rounded-md bg-rose-50 dark:bg-rose-900/30 p-3 text-sm font-semibold text-rose-700 dark:text-rose-300">
                Demo flow: `I Want to Help` click karo, phir `Request Help` se nearby alert trigger hoga.
              </p>
            )}
          </div>
          <div
            onDoubleClick={() => toggleCard("status-volunteer")}
            onTouchEnd={() => handleCardTap("status-volunteer")}
            className="card-animate cursor-pointer rounded-md border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm"
          >
            <div className="flex items-center gap-3"><CheckCircle2 className="text-emerald-500 dark:text-emerald-400" /><h2 className="text-xl font-black dark:text-white">Volunteer Alerts</h2></div>
            <p className="mt-5 text-sm font-semibold text-slate-600 dark:text-slate-400">{volunteerStatus}</p>
            <div className="mt-4 space-y-2">
              {alerts.length === 0 ? <p className="text-sm text-slate-500 dark:text-slate-500">No SOS received yet.</p> : alerts.map((alert) => (
                <div key={alert.emergencyId} className="rounded-md bg-rose-50 dark:bg-rose-900/20 p-3 text-sm font-semibold text-rose-700 dark:text-rose-400">Emergency {alert.emergencyId} is {alert.distanceKm} km away.</div>
              ))}
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">Double tap to {expandedCards["status-volunteer"] ? "close" : "open"}</p>
            {expandedCards["status-volunteer"] && (
              <p className="mt-2 rounded-md bg-emerald-50 dark:bg-emerald-900/30 p-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                Volunteer login active ho to live nearby SOS cards yahi section me auto update honge.
              </p>
            )}
          </div>
        </section>

        <section id="dashboard" className="section-animate mx-auto max-w-7xl scroll-mt-24 px-5 py-14 lg:px-8">
          <div className="rounded-xl border border-slate-100 dark:border-slate-700 bg-white/90 dark:bg-slate-800 p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-blue-600 dark:text-blue-400">Dashboard</p>
                <h2 className="mt-1 text-3xl font-black text-slate-950 dark:text-white">Your live control center</h2>
              </div>
              {!currentUser ? (
                <button onClick={() => { setAuthMessage(""); setModal("login"); }} className="h-11 rounded-md bg-blue-600 px-6 text-sm font-bold text-white hover:bg-blue-700">
                  Login to access full dashboard
                </button>
              ) : (
                <span className="rounded-md bg-emerald-50 dark:bg-emerald-900/30 px-4 py-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  Logged in as {currentUser.name}
                </span>
              )}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {dashboardCards.map((card) => (
                <article key={card.label} className={`card-animate rounded-md p-5 ${card.tone}`}>
                  <p className="text-xs font-bold uppercase tracking-wide opacity-80">{card.label}</p>
                  <p className="mt-2 text-xl font-black">{card.value}</p>
                </article>
              ))}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-md border border-slate-100 dark:border-slate-700 p-5">
                <p className="text-sm font-black text-slate-700 dark:text-slate-300">Emergency Status</p>
                <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-400">{sosStatus}</p>
              </div>
              <div className="rounded-md border border-slate-100 dark:border-slate-700 p-5">
                <p className="text-sm font-black text-slate-700 dark:text-slate-300">Volunteer Channel</p>
                <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-400">{volunteerStatus}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              {dashboardTrends.map((trend) => (
                <div key={trend.label} className="rounded-md border border-slate-100 dark:border-slate-700 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{trend.label}</p>
                    <span className="text-sm font-black text-slate-900 dark:text-slate-100">{trend.value}%</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-700">
                    <div className={`h-2 rounded-full ${trend.color}`} style={{ width: `${trend.value}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-md border border-slate-100 dark:border-slate-700 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-black text-slate-700 dark:text-slate-300">Recent SOS Feed</p>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Live</span>
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="pb-2 pr-4">SOS ID</th>
                        <th className="pb-2 pr-4">Distance</th>
                        <th className="pb-2 pr-4">Status</th>
                        <th className="pb-2">Source</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-700 dark:text-slate-300">
                      {dashboardSosRows.slice(0, 5).map((row) => (
                        <tr key={row.id} className="border-t border-slate-100 dark:border-slate-700">
                          <td className="py-2 pr-4 font-bold">{row.id}</td>
                          <td className="py-2 pr-4">{row.distanceKm} km</td>
                          <td className="py-2 pr-4">
                            <span className="rounded-full bg-emerald-50 dark:bg-emerald-900/40 px-2 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                              {row.status}
                            </span>
                          </td>
                          <td className="py-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">{row.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-md border border-slate-100 dark:border-slate-700 p-5">
                <p className="text-sm font-black text-slate-700 dark:text-slate-300">Volunteer Activity</p>
                <div className="mt-3 space-y-3">
                  {dashboardVolunteerRows.map((row) => (
                    <div key={row.name} className="rounded-md bg-slate-50 dark:bg-slate-700/60 p-3">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-slate-900 dark:text-slate-100">{row.name}</p>
                        <span className="rounded-full bg-blue-50 dark:bg-blue-900/40 px-2 py-1 text-xs font-bold text-blue-700 dark:text-blue-300">{row.channel}</span>
                      </div>
                      <p className="mt-1 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{row.role}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">{row.status}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <ReportPage currentUser={currentUser} />

        <section id="features" className="section-animate mx-auto max-w-7xl scroll-mt-24 px-5 pb-16 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-black text-slate-950 dark:text-white">Why AidConnect?</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">We make community help simple, fast and effective.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {features.map(({ title, text, icon: Icon, bg }) => (
              <article key={title} className="card-animate group rounded-md border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-[0_18px_40px_rgba(37,99,235,0.14)]">
                <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${bg} text-white shadow-lg transition group-hover:scale-110`}><Icon size={28} /></span>
                <h3 className="mt-6 text-lg font-black dark:text-white">{title}</h3>
                <p className="mt-3 leading-7 text-slate-600 dark:text-slate-400">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="contact" className="section-animate bg-slate-50 dark:bg-slate-900 py-16">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-blue-600 dark:text-blue-400">Contact</p>
              <h2 className="mt-3 text-4xl font-black dark:text-white">Need help with the demo?</h2>
              <div className="mt-6 space-y-4 text-slate-600 dark:text-slate-400">
                <p className="flex items-center gap-3"><Mail size={20} className="text-blue-600 dark:text-blue-400" /> support@aidconnect.local</p>
                <a href={`tel:${SUPPORT_PHONE_E164}`} className="flex items-center gap-3 hover:text-blue-600 dark:hover:text-blue-400"><Phone size={20} className="text-blue-600 dark:text-blue-400" /> {SUPPORT_PHONE_DISPLAY}</a>
                <a
                  href={aiWhatsAppLink("Namaste, mujhe AidConnect support chahiye.")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 font-bold text-white hover:bg-emerald-600"
                >
                  <MessageCircle size={18} />
                  WhatsApp Support
                </a>
              </div>
            </div>
            <div className="space-y-5">
              <form onSubmit={handleContact} className="glass-card rounded-md border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name" value={contactForm.name} onChange={(name) => setContactForm((form) => ({ ...form, name }))} placeholder="Your name" />
                  <Field label="Phone" value={contactForm.phone} onChange={(phone) => setContactForm((form) => ({ ...form, phone }))} placeholder="Phone number" />
                </div>
                <label className="mt-4 block text-sm font-bold text-slate-700 dark:text-slate-300">
                  Message
                  <textarea value={contactForm.message} onChange={(event) => setContactForm((form) => ({ ...form, message: event.target.value }))} className="mt-2 min-h-32 w-full rounded-md border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-4 font-semibold outline-none transition focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/30" placeholder="Write your message" />
                </label>
                <button className="mt-4 h-12 rounded-md bg-blue-600 px-7 font-bold text-white hover:bg-blue-700">Send Message</button>
                {contactStatus && <p className="mt-4 rounded-md bg-emerald-50 dark:bg-emerald-900/20 p-3 text-sm font-bold text-emerald-700 dark:text-emerald-400">{contactStatus}</p>}
              </form>

              <div className="glass-card rounded-md border border-blue-100 dark:border-blue-900/50 bg-white dark:bg-slate-800 p-6 shadow-sm">
                <p className="text-sm font-black uppercase tracking-wide text-blue-600 dark:text-blue-400">AI Assistance</p>
                <h3 className="mt-2 text-xl font-black dark:text-white">AI first, then volunteer transfer</h3>
                <div className="mt-4 max-h-56 space-y-3 overflow-y-auto rounded-md bg-slate-50 dark:bg-slate-900 p-3">
                  {aiMessages.map((message, index) => (
                    <div key={`${message.role}-${index}`} className={`rounded-md px-3 py-2 text-sm ${message.role === "assistant" ? "bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300" : "bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200"}`}>
                      {message.text}
                    </div>
                  ))}
                </div>
                {!aiTransferReady && (
                  <form onSubmit={handleAiSubmit} className="mt-4 flex gap-3">
                    <input
                      value={aiDraft}
                      onChange={(event) => setAiDraft(event.target.value)}
                      className="h-11 flex-1 rounded-md border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white px-4 font-semibold outline-none transition focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/30"
                      placeholder="Reply here..."
                    />
                    <button className="h-11 rounded-md bg-blue-600 px-5 font-bold text-white hover:bg-blue-700">Send</button>
                  </form>
                )}

                {aiTransferReady && aiSummary && (
                  <div className="mt-4 rounded-md border border-emerald-100 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-900/20 p-4">
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Transfer ready for {aiSummary.name || "user"} ({aiSummary.preferredMode}).</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <a href={`tel:${SUPPORT_PHONE_E164}`} className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">
                        <Phone size={16} />
                        Call Volunteer
                      </a>
                      <a
                        href={aiWhatsAppLink(`Namaste, AI assistant ne mujhe volunteer transfer kiya hai.\nName: ${aiSummary.name || "N/A"}\nIssue: ${aiSummary.issue || "N/A"}\nPreferred: ${aiSummary.preferredMode}`)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle size={16} />
                        WhatsApp Volunteer
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <a
        href={aiWhatsAppLink("Namaste, mujhe support chahiye.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Open WhatsApp support"
        className="fixed bottom-6 right-6 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_15px_32px_rgba(16,185,129,0.35)] transition hover:-translate-y-1 hover:bg-emerald-600"
      >
        <MessageCircle size={24} />
      </a>

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          className="fixed bottom-6 left-6 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-[0_14px_30px_rgba(37,99,235,0.35)] transition hover:-translate-y-1 hover:bg-blue-700"
        >
          <ArrowUp size={20} />
        </button>
      )}

      <footer className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-slate-100 dark:border-slate-700 px-5 py-7 text-sm text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>&copy; 2026 AidConnect. All rights reserved.</p>
        <div className="flex gap-8"><a href="#privacy" className="hover:text-blue-600 dark:hover:text-blue-400">Privacy Policy</a><a href="#terms" className="hover:text-blue-600 dark:hover:text-blue-400">Terms of Service</a><a href="#contact" className="hover:text-blue-600 dark:hover:text-blue-400">Contact Us</a></div>
      </footer>

      {modal === "login" && (
        <Modal title="Login" onClose={() => setModal(null)}>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <Field label="Phone Number" value={loginForm.phone} onChange={(phone) => setLoginForm({ phone })} placeholder="9000000002" />
            <button className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-blue-600 font-bold text-white hover:bg-blue-700">
              <LockKeyhole size={18} /> Login
            </button>
            {authMessage && <p className="rounded-md bg-blue-50 dark:bg-blue-900/20 p-3 text-sm font-bold text-blue-700 dark:text-blue-400">{authMessage}</p>}
          </form>
        </Modal>
      )}

      {modal === "signup" && (
        <Modal title="Sign Up" onClose={() => setModal(null)}>
          <form onSubmit={handleSignup} className="mt-6 space-y-4">
            <Field label="Name" value={signupForm.name} onChange={(name) => setSignupForm((form) => ({ ...form, name }))} placeholder="Your name" />
            <Field label="Phone Number" value={signupForm.phone} onChange={(phone) => setSignupForm((form) => ({ ...form, phone }))} placeholder="9000000004" />
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
              Role
              <select value={signupForm.role} onChange={(event) => setSignupForm((form) => ({ ...form, role: event.target.value }))} className="mt-2 h-12 w-full rounded-md border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white px-4 font-semibold outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/30">
                <option value="volunteer">Volunteer</option>
                <option value="civilian">Civilian</option>
                <option value="rescuer">Rescuer</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <button className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-blue-600 font-bold text-white hover:bg-blue-700">
              <UserPlus size={18} /> Create Account
            </button>
            {authMessage && <p className="rounded-md bg-blue-50 dark:bg-blue-900/20 p-3 text-sm font-bold text-blue-700 dark:text-blue-400">{authMessage}</p>}
          </form>
        </Modal>
      )}
    </div>
  );
}

export default App;
