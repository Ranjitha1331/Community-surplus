import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Routes, Route, Link, NavLink, useNavigate, useParams } from "react-router-dom";
import {
  Search, MapPin, ShoppingBag, UserRound, Heart, Menu, Leaf, ArrowRight,
  ShieldCheck, Package, Clock3, Star, Plus, Minus, SlidersHorizontal,
  LayoutDashboard, ClipboardList, Repeat2, Settings, LogOut, Camera,
  CheckCircle2, ChevronDown, Truck, HandHeart, Recycle, Sparkles, Bell,
  MapPinned, Wallet, CircleHelp, X
} from "lucide-react";
import { api } from "./api";

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

const initialItems = [
  { id: 1, name: "Cordless Power Drill", category: "Tools & DIY", price: 0, deposit: 300, owner: "Ananya", distance: "0.8 km away", rating: 4.9, reviews: 18, condition: "Like new", emoji: "🛠️", color: "mint", description: "A reliable cordless drill for home repairs, furniture assembly and small DIY projects. Includes charger and two drill bits.", available: true },
  { id: 2, name: "Aluminium Step Ladder", category: "Home & Garden", price: 0, deposit: 200, owner: "Rahul", distance: "1.2 km away", rating: 4.8, reviews: 12, condition: "Good", emoji: "🪜", color: "peach", description: "Sturdy foldable ladder, perfect for reaching shelves, changing bulbs and small home maintenance tasks.", available: true },
  { id: 3, name: "DSLR Camera Kit", category: "Electronics", price: 0, deposit: 1200, owner: "Meera", distance: "1.5 km away", rating: 5.0, reviews: 9, condition: "Excellent", emoji: "📷", color: "lavender", description: "Camera body with standard lens, battery and carry case. Great for a weekend event or a photography project.", available: true },
  { id: 4, name: "Camping Tent – 4 Person", category: "Sports & Outdoors", price: 0, deposit: 500, owner: "Karthik", distance: "2.1 km away", rating: 4.7, reviews: 21, condition: "Good", emoji: "⛺", color: "yellow", description: "Four-person tent with rain cover and storage bag. Ideal for a short camping trip.", available: true },
  { id: 5, name: "Electric Pressure Washer", category: "Tools & DIY", price: 0, deposit: 700, owner: "Divya", distance: "2.4 km away", rating: 4.9, reviews: 7, condition: "Like new", emoji: "🚿", color: "blue", description: "Compact pressure washer suitable for patios, bikes, cars and outdoor cleaning.", available: true },
  { id: 6, name: "Karaoke Speaker & Mic", category: "Events & Party", price: 0, deposit: 400, owner: "Arjun", distance: "2.8 km away", rating: 4.6, reviews: 14, condition: "Good", emoji: "🎤", color: "pink", description: "Portable Bluetooth speaker with wireless microphone. Perfect for small gatherings and celebrations.", available: true },
  { id: 7, name: "Badminton Set", category: "Sports & Outdoors", price: 0, deposit: 150, owner: "Sneha", distance: "0.6 km away", rating: 4.9, reviews: 11, condition: "Good", emoji: "🏸", color: "mint", description: "Two rackets, shuttlecocks and a carry case. Ready for a friendly game.", available: true },
  { id: 8, name: "Projector – Full HD", category: "Electronics", price: 0, deposit: 900, owner: "Vikram", distance: "3.0 km away", rating: 4.8, reviews: 16, condition: "Excellent", emoji: "📽️", color: "lavender", description: "Full HD projector with HDMI cable and remote. Great for movie nights or presentations.", available: true }
];

const categories = [
  { name: "Tools & DIY", icon: "🛠️", count: "24 items" },
  { name: "Electronics", icon: "📷", count: "18 items" },
  { name: "Home & Garden", icon: "🪴", count: "32 items" },
  { name: "Sports & Outdoors", icon: "🏕️", count: "16 items" },
  { name: "Events & Party", icon: "🎉", count: "11 items" },
  { name: "Kitchen", icon: "🍳", count: "20 items" }
];

function App() {
  const [user, setUser] = useState(() => {
    try { return localStorage.getItem("csm-token") ? JSON.parse(localStorage.getItem("csm-user")) : null; } catch { return null; }
  });
  const [items, setItems] = useState([]);
  useEffect(() => {
    api("/items")
        .then(data => setItems(data.map(item => ({
            ...item,
            id: item._id,
            owner: item.owner?.name || "Community member",
            ownerId: item.owner?._id,
            price: 0,
            distance: item.location || "Location not specified",
            rating: "New",
            reviews: 0,
            color: "mint"
        }))))
        .catch(err => notify(err.message));
}, []);
  const [requests, setRequests] = useState(() => {
    try { return JSON.parse(localStorage.getItem("csm-requests")) || []; }
    catch { return []; }
  });
  useEffect(() => {
    localStorage.setItem("csm-requests", JSON.stringify(requests));
  }, [requests]);
  const [toast, setToast] = useState("");
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const login = (details) => { setUser(details); localStorage.setItem("csm-user", JSON.stringify(details)); };
  const logout = () => {
    setUser(null);
    localStorage.removeItem("csm-user");
    localStorage.removeItem("csm-token");
    notify("You have been signed out.");
};
  const addItem = async (item) => {
    const data = await api("/items", "POST", {
        ...item,
        location: user.location
    });

    setItems(old => [{
        ...data,
        id: data._id,
        owner: user.name,
        ownerId: user.id,
        ownerEmail: user.email,
        price: 0,
        distance: data.location || "Location not specified",
        rating: "New",
        reviews: 0,
        color: "mint"
    }, ...old]);
};
  const requestItem = (item) => {
    if (item.ownerId === user?.id) {
    notify("You cannot borrow your own listing.");
    return false;
}

if (!item.available) {
    notify("This item is currently unavailable.");
    return false;
}
    const alreadyRequested = requests.some(r => r.itemId === item.id && r.requesterEmail === user?.email && r.status === "Pending");
    if (alreadyRequested) {
      notify("You already have a pending request for this item.");
      return false;
    }
    setRequests((old) => [{
      id: `REQ-${Date.now()}`,
      itemId: item.id,
      item: item.name,
      owner: item.owner,
      ownerName: item.owner,
      ownerEmail: item.ownerEmail || "",
      requesterName: user?.name || "Community member",
      requesterEmail: user?.email || "",
      date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      status: "Pending",
      type: "Borrowing",
      deposit: item.deposit
    }, ...old]);
    return true;
  };
  return (
    <AuthContext.Provider value={{ user, login, logout, items, addItem, requests, setRequests, requestItem, notify }}>
      <div className="app-shell">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/item/:id" element={<ItemDetails />} />
          <Route path="/list-item" element={<Protected><ListItem /></Protected>} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/requests" element={<Protected><Requests /></Protected>} />
          <Route path="/transactions" element={<Protected><Transactions /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/signin" element={<AuthPage mode="signin" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
        {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
      </div>
    </AuthContext.Provider>
  );
}

function Header() {
  const { user, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const submit = (e) => { e.preventDefault(); navigate(`/browse?q=${encodeURIComponent(query)}`); };
  return <>
    <div className="top-strip"><span><Leaf size={13} /> Share more. Buy less. Live greener.</span><span>Building a sharing community, one item at a time</span></div>
    <header className="header">
      <Link to="/" className="brand"><span className="brand-mark"><Recycle size={24}/></span><span>community<span className="brand-light">surplus</span><small>MESH</small></span></Link>
      <form className="searchbar" onSubmit={submit}>
        <select aria-label="Search category"><option>All categories</option>{categories.map(c => <option key={c.name}>{c.name}</option>)}</select>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search for items to borrow near you..." />
        <button aria-label="Search"><Search size={20}/></button>
      </form>
      <div className="header-actions">
        <Link to="/browse" className="location-link"><MapPin size={17}/><span><small>Delivering to</small><b>Your neighbourhood</b></span></Link>
        {user ? <Link to="/dashboard" className="account-link"><UserRound size={18}/><span><small>Hello, {user.name?.split(" ")[0]}</small><b>Account</b></span></Link> : <Link to="/signin" className="account-link"><UserRound size={18}/><span><small>Hello, sign in</small><b>Account</b></span></Link>}
        <Link to="/requests" className="header-icon" aria-label="Requests"><Heart size={21}/><small>Requests</small></Link>
        <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}><Menu/></button>
      </div>
    </header>
    <nav className={`nav ${mobileOpen ? "nav-open" : ""}`}>
      <div className="nav-inner">
        <Link to="/browse" className="nav-all"><Menu size={17}/> All items</Link>
        <NavLink to="/browse">Explore nearby</NavLink>
        <NavLink to="/list-item">Lend an item</NavLink>
        <NavLink to="/how-it-works">How it works</NavLink>
        <NavLink to="/dashboard">My community</NavLink>
        <span className="nav-spacer"/>
        {user ? <button className="nav-signout" onClick={logout}><LogOut size={14}/> Sign out</button> : <Link to="/signup" className="nav-join">Join the community <ArrowRight size={14}/></Link>}
      </div>
    </nav>
  </>;
}

function Footer() {
  return <footer className="footer">
    <div className="footer-main">
      <div className="footer-brand"><div className="brand"><span className="brand-mark"><Recycle size={24}/></span><span>community<span className="brand-light">surplus</span><small>MESH</small></span></div><p>A neighbourhood where useful things get used more. Borrow, lend and make a little less waste together.</p></div>
      <div><h4>Discover</h4><Link to="/browse">Browse items</Link><Link to="/list-item">Lend an item</Link><Link to="/how-it-works">How it works</Link></div>
      <div><h4>Your account</h4><Link to="/dashboard">Dashboard</Link><Link to="/requests">My requests</Link><Link to="/profile">Profile</Link></div>
      <div><h4>Our purpose</h4><span>Responsible consumption</span><span>Neighbourhood trust</span><span>Less waste, more sharing</span></div>
    </div>
    <div className="footer-bottom"><span>© 2026 Community Surplus Mesh</span><span>Designed for SDG 12 · Responsible Consumption and Production</span></div>
  </footer>;
}

function ProductCard({ item }) {
  return <article className="product-card">
    <Link to={`/item/${item.id}`} className={`product-image ${item.color || "mint"}`}><span className="item-emoji">{item.emoji}</span><span className="condition-pill">{item.condition}</span><button className="save-btn" onClick={e => { e.preventDefault(); e.currentTarget.classList.toggle("saved"); }}><Heart size={17}/></button></Link>
    <div className="product-info">
      <div className="product-category">{item.category}</div>
      <Link to={`/item/${item.id}`} className="product-name">{item.name}</Link>
      <div className="rating"><Star size={13} fill="currentColor"/> {item.rating} <span>({item.reviews} reviews)</span></div>
      <div className="product-price"><strong style={{ color: "#218838" }}>FREE 💚</strong><span> to borrow</span></div>
      <div className="product-deposit" style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "8px", fontSize: "13px", color: "#52615a" }}>
        <ShieldCheck size={14} /> Refundable deposit: <strong style={{ color: "#26352d" }}>₹{item.deposit}</strong>
      </div>
      <div className="product-meta"><MapPin size={13}/>{item.distance}</div>
      <Link to={`/item/${item.id}`} className="borrow-btn">View item <ArrowRight size={14}/></Link>
    </div>
  </article>;
}

function Home() {
  const { items } = useAuth();
  return <>
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15}/> THE NEIGHBOURHOOD SHARING NETWORK</div>
          <h1>Good things are<br/><em>better shared.</em></h1>
          <p>Why buy something you'll use once? Borrow useful things from people nearby, lend what you own, and make your community a little greener.</p>
          <div className="hero-buttons"><Link to="/browse" className="btn-primary">Explore items <ArrowRight size={17}/></Link><Link to="/list-item" className="btn-secondary">Lend something</Link></div>
          <div className="hero-proof"><div className="avatar-stack"><i>👩🏻</i><i>👨🏽</i><i>👩🏾</i><i>👨🏻</i></div><span><b>Growing together</b><small>Neighbours helping neighbours</small></span></div>
        </div>
        <div className="hero-art">
          <div className="hero-circle"><div className="hero-illustration">🧰</div><div className="float-card float-top"><span>🌱</span><div><b>Less waste</b><small>More reuse</small></div></div><div className="float-card float-bottom"><span>🤝</span><div><b>Built on trust</b><small>Share locally</small></div></div><div className="hero-sticker">BORROW<br/>BETTER</div></div>
        </div>
      </section>
      <section className="stats-strip">
        <div><strong>120+</strong><span>Items shared</span></div><div><strong>85+</strong><span>Local members</span></div><div><strong>₹45k+</strong><span>Community savings</span></div><div><strong>SDG 12</strong><span>Responsible consumption</span></div>
      </section>
      <section className="section container">
        <div className="section-heading"><div><div className="eyebrow">FIND WHAT YOU NEED</div><h2>Explore by category</h2><p>From weekend projects to everyday needs.</p></div><Link to="/browse" className="text-link">View all categories <ArrowRight size={16}/></Link></div>
        <div className="category-grid">{categories.map((c, i) => <Link to={`/browse?category=${encodeURIComponent(c.name)}`} className="category-card" key={c.name}><span className={`category-icon cat-${i}`}>{c.icon}</span><b>{c.name}</b><small>{c.count}</small><ArrowRight className="category-arrow" size={16}/></Link>)}</div>
      </section>
      <section className="section featured-section">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">READY WHEN YOU NEED THEM</div><h2>Popular near you</h2><p>Useful things shared by your neighbours.</p></div><Link to="/browse" className="text-link">Explore all items <ArrowRight size={16}/></Link></div>
          <div className="product-grid">{items.slice(0, 4).map(item => <ProductCard key={item.id} item={item}/>)}</div>
        </div>
      </section>
      <section className="impact-banner container"><div className="impact-icon"><Leaf size={29}/></div><div><div className="eyebrow">SMALL ACTIONS. BIGGER IMPACT.</div><h2>Every borrow is a purchase you might not need to make.</h2><p>Share resources, save money and help reduce unnecessary consumption.</p></div><Link to="/how-it-works" className="btn-light">See how it works <ArrowRight size={16}/></Link></section>
      <section className="section container how-preview"><div className="section-heading"><div><div className="eyebrow">SIMPLE. LOCAL. TRUSTED.</div><h2>Sharing made simple</h2></div><Link to="/how-it-works" className="text-link">Learn more <ArrowRight size={16}/></Link></div><div className="steps-grid"><Step n="01" icon={<Search/>} title="Find nearby" text="Search for the things you need in your neighbourhood."/><Step n="02" icon={<HandHeart/>} title="Request to borrow" text="Send a request. The owner approves and confirms the details."/><Step n="03" icon={<ShieldCheck/>} title="Borrow with trust" text="A refundable deposit helps protect both neighbours."/><Step n="04" icon={<Recycle/>} title="Return & repeat" text="Return the item, build your trust score and share again."/></div></section>
    </main>
  </>;
}

function Step({n, icon, title, text}) { return <div className="step-card"><span className="step-number">{n}</span><div className="step-icon">{icon}</div><h3>{title}</h3><p>{text}</p></div>; }

function Browse() {
  const { items } = useAuth();
  const params = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(params.get("q") || "");
  const [category, setCategory] = useState(params.get("category") || "All categories");
  const [sort, setSort] = useState("recommended");
  const filtered = useMemo(() => {
    let result = items.filter(i => (category === "All categories" || i.category === category) && `${i.name} ${i.category} ${i.owner}`.toLowerCase().includes(search.toLowerCase()));
    if (sort === "price-low") result.sort((a,b) => a.price-b.price);
    if (sort === "price-high") result.sort((a,b) => b.price-a.price);
    return result;
  }, [items, category, search, sort]);
  return <main className="page container">
    <div className="breadcrumb"><Link to="/">Home</Link> / Explore items</div>
    <div className="page-title-row"><div><div className="eyebrow">YOUR NEIGHBOURHOOD MARKETPLACE</div><h1>Explore items</h1><p>Find useful things shared by people around you.</p></div><Link to="/list-item" className="btn-primary"><Plus size={17}/> Lend an item</Link></div>
    <div className="browse-layout">
      <aside className="filter-panel"><h3><SlidersHorizontal size={17}/> Filters</h3><label>Category</label><select value={category} onChange={e=>setCategory(e.target.value)}><option>All categories</option>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select><label>Search</label><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search items..."/><label>Sort by</label><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><div className="filter-note"><ShieldCheck size={17}/><span>Exact pickup locations are shared only after a request is approved.</span></div></aside>
      <div className="browse-results"><div className="results-top"><b>{filtered.length} items found</b><span><MapPin size={14}/> Within your neighbourhood</span></div>{filtered.length ? <div className="product-grid">{filtered.map(item=><ProductCard item={item} key={item.id}/>)}</div> : <div className="empty-state"><span>🔎</span><h3>No items found</h3><p>Try another search or category.</p><button className="btn-secondary" onClick={()=>{setSearch("");setCategory("All categories");}}>Clear filters</button></div>}</div>
    </div>
  </main>;
}

function ItemDetails() {
  const { id } = useParams();
  const { items, user, requestItem, notify } = useAuth();
  const item = items.find(i => String(i.id) === id);
  const navigate = useNavigate();
  if (!item) return <main className="page container"><div className="empty-state"><h2>Item not found</h2><Link to="/browse" className="btn-primary">Browse items</Link></div></main>;
  const borrow = () => {
    if (!user) { notify("Please sign in to request an item."); navigate("/signin"); return; }
    const sent = requestItem(item);
    if (sent) { notify("Borrow request sent to the owner."); navigate("/requests"); }
  };
  return <main className="page container"><div className="breadcrumb"><Link to="/">Home</Link> / <Link to="/browse">Explore</Link> / {item.name}</div><div className="detail-layout"><div className={`detail-image ${item.color}`}><span>{item.emoji}</span><small>{item.condition} condition</small></div><div className="detail-info"><div className="eyebrow">{item.category}</div><h1>{item.name}</h1><div className="rating"><Star size={15} fill="currentColor"/> {item.rating} <span>({item.reviews} neighbour reviews)</span></div><p className="detail-description">{item.description}</p><div className="price-panel"><div><small>Borrowing cost</small><strong style={{ color: "#218838" }}>FREE 💚</strong></div><div><small>Refundable security deposit</small><strong>₹{item.deposit}</strong></div></div><div className="owner-card"><div className="owner-avatar">{item.owner[0]}</div><div><small>Shared by</small><b>{item.owner}</b><span><MapPin size={13}/>{item.distance}</span></div><span className="verified"><ShieldCheck size={15}/> Trusted member</span></div><div className="detail-trust"><ShieldCheck size={18}/><p>Your deposit is refundable after the item is returned in good condition. Exact pickup details are shared after approval.</p></div><button className="btn-primary btn-wide" onClick={borrow}>Request to borrow <ArrowRight size={17}/></button><small className="muted-note"><LockIcon/> No payment is collected in this demo.</small></div></div></main>;
}
function LockIcon(){return <ShieldCheck size={13}/>;}

function Protected({children}) { const {user}=useAuth(); return user ? children : <AuthRedirect/>; }
function AuthRedirect(){return <main className="page container"><div className="empty-state"><span>🔐</span><h2>Sign in to continue</h2><p>Create an account or sign in to access your community dashboard.</p><Link className="btn-primary" to="/signin">Sign in</Link></div></main>;}

function AuthPage({mode}) {
  const isSignup = mode === "signup";
  const {login, notify} = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({name:"",email:"",phone:"",location:"",password:""});
  const update = e => setForm({...form,[e.target.name]:e.target.value});
  const submit = async (e) => {
    e.preventDefault();

    try {
        if (isSignup)
            await api("/auth/register", "POST", form);

        const data = await api("/auth/login", "POST", {
            email: form.email,
            password: form.password
        });

        localStorage.setItem("csm-token", data.token);
        login(data.user);

        notify(isSignup ? "Welcome to the community!" : "Welcome back!");
        navigate("/dashboard");
    } catch (err) {
        notify(err.message);
    }
  };
  return <main className="auth-page"><div className="auth-art"><div className="auth-art-inner"><span className="auth-leaf"><Recycle size={34}/></span><div className="eyebrow">COMMUNITY SURPLUS MESH</div><h2>Good things<br/>go <em>further</em><br/>together.</h2><p>Share what you have. Borrow what you need. Build a more connected, sustainable neighbourhood.</p><div className="auth-art-emoji">🧰 🌱 🤝</div></div></div><div className="auth-form-wrap"><div className="auth-form"><Link to="/" className="back-link">← Back to home</Link><div className="eyebrow">{isSignup ? "BECOME A MEMBER" : "WELCOME BACK"}</div><h1>{isSignup ? "Join your community" : "Sign in to your account"}</h1><p className="auth-sub">{isSignup ? "Create an account and start sharing locally." : "Your neighbourhood sharing network is waiting."}</p><form onSubmit={submit}>{isSignup && <><label>Full name</label><input name="name" value={form.name} onChange={update} placeholder="Enter your full name" required/><label>Phone number</label><input name="phone" value={form.phone} onChange={update} placeholder="+91 98765 43210"/></>}<label>Email address</label><input type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" required/><label>Password</label><input type="password" name="password" value={form.password} onChange={update} placeholder="Enter your password" required minLength="8"/>{isSignup && <><label>Your neighbourhood</label><input name="location" value={form.location} onChange={update} placeholder="e.g. Vijayanagar, Bengaluru"/></>}<button className="btn-primary btn-wide">{isSignup ? "Create account" : "Sign in"} <ArrowRight size={17}/></button></form><div className="auth-switch">{isSignup ? "Already a member?" : "New to Community Surplus Mesh?"} <Link to={isSignup ? "/signin" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></div><div className="auth-security"><ShieldCheck size={16}/> Your details stay private. Exact addresses are never public.</div></div></div></main>;
}

function ListItem() {
  const { addItem, notify } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    category: "Tools & DIY",
    deposit: "",
    condition: "Good",
    description: "",
    emoji: "📦"
  });

  const update = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();

        try {
            await addItem({
                ...form,
                deposit: Number(form.deposit)
            });

            notify("Your item is now listed!");
            navigate("/browse");
        } catch (err) {
            notify(err.message);
        }
    };

  return (
    <main className="page container narrow-page">
      <div className="breadcrumb">
        <Link to="/">Home</Link> / Lend an item
      </div>

      <div className="page-heading">
        <div className="eyebrow">GIVE YOUR THINGS A SECOND LIFE</div>
        <h1>List an item</h1>
        <p>Share something useful with someone in your neighbourhood.</p>
      </div>

      <form className="form-card" onSubmit={submit}>
        <div className="form-section-title">
          <span>01</span>
          <div>
            <h3>Item information</h3>
            <p>Tell your neighbours what you're sharing.</p>
          </div>
        </div>

        <label>Item name *</label>
        <input
          name="name"
          value={form.name}
          onChange={update}
          required
          placeholder="e.g. Cordless power drill"
        />

        <div className="form-two">
          <div>
            <label>Category *</label>
            <select name="category" value={form.category} onChange={update}>
              {categories.map(c => <option key={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label>Condition</label>
            <select name="condition" value={form.condition} onChange={update}>
              <option>Like new</option>
              <option>Excellent</option>
              <option>Good</option>
              <option>Fair</option>
            </select>
          </div>
        </div>

        <label>Description *</label>
        <textarea
          name="description"
          value={form.description}
          onChange={update}
          required
          rows="4"
          placeholder="Describe the item, what's included and any usage notes..."
        />

        <label>Choose an item icon</label>
        <div className="emoji-picker">
          {["📦", "🛠️", "📷", "🪜", "⛺", "🎤", "🏸", "🍳", "🪴", "📽️"].map(em => (
            <button
              type="button"
              className={form.emoji === em ? "selected" : ""}
              onClick={() => setForm({ ...form, emoji: em })}
              key={em}
            >
              {em}
            </button>
          ))}
        </div>

        <div className="form-section-title space-top">
          <span>02</span>
          <div>
            <h3>Borrowing details</h3>
            <p>Borrowing is free. A refundable deposit helps protect both neighbours.</p>
          </div>
        </div>

        <label>Borrowing cost</label>
        <div style={{
          background: "#eaf7ed",
          border: "1px solid #b8dfc0",
          borderRadius: "8px",
          padding: "14px",
          color: "#218838",
          fontWeight: 700,
          marginBottom: "18px"
        }}>
          FREE 💚
          <div style={{ fontSize: "13px", fontWeight: 400, marginTop: "4px" }}>
            We don't charge for borrowing in our community!
          </div>
        </div>

        <label>Refundable security deposit (₹) *</label>
        <input
          name="deposit"
          type="number"
          min="0"
          value={form.deposit}
          onChange={update}
          required
          placeholder="e.g. 300"
        />

        <div className="form-note">
          <ShieldCheck size={18}/>
          <span>Deposits are simulated in this prototype. In a live system, payments would be handled by a secure escrow partner.</span>
        </div>

        <button className="btn-primary btn-wide">
          Publish my listing <ArrowRight size={17}/>
        </button>
      </form>
    </main>
  );
}

function Dashboard() {
  const {user,requests,items}=useAuth();
  return <main className="page container"><div className="dashboard-welcome"><div><div className="eyebrow">YOUR COMMUNITY SPACE</div><h1>Hello, {user.name?.split(" ")[0]} 👋</h1><p>Here's what's happening in your sharing community.</p></div><div style={{display:"flex", gap:"10px", flexWrap:"wrap"}}>
    <Link to="/profile" className="btn-secondary">
        <UserRound size={17}/> My Profile
    </Link>

    <Link to="/list-item" className="btn-primary">
        <Plus size={17}/> List an item
    </Link>
</div></div><div className="dashboard-stats"><Metric icon={<ShieldCheck/>} label="Your trust score" value="82 / 100" sub="Great standing" tone="green"/><Metric icon={<Repeat2/>} label="Items borrowed" value="8" sub="Across 6 neighbours"/><Metric icon={<HandHeart/>} label="Items shared" value="5" sub="Helping your community"/><Metric icon={<Leaf/>} label="Purchases avoided" value="₹3,450" sub="Estimated savings" tone="green"/></div><div className="dashboard-columns"><section className="panel"><div className="panel-heading"><h2>Recent requests</h2><Link to="/requests">View all <ArrowRight size={14}/></Link></div><div className="activity-list">{requests.slice(0,3).map(r=><div className="activity-row" key={r.id}><span className="activity-icon"><Package/></span><div><b>{r.item}</b><small>{r.type} · {r.date}</small></div><Status status={r.status}/></div>)}</div></section><section className="panel impact-card"><div className="impact-leaf"><Leaf/></div><div className="eyebrow">YOUR GREEN IMPACT</div><h2>You're making a difference.</h2><p>Every time you borrow instead of buying, you help reduce waste and make better use of existing resources.</p><div className="impact-progress"><span style={{width:"68%"}}/></div><small>Community contribution level · 68%</small><Link to="/how-it-works" className="text-link">How impact is measured <ArrowRight size={14}/></Link></section></div><section className="section dashboard-listings"><div className="section-heading"><div><div className="eyebrow">DISCOVER MORE</div><h2>Recommended for you</h2></div><Link to="/browse" className="text-link">Browse all <ArrowRight size={15}/></Link></div><div className="product-grid">{items.slice(0,4).map(i=><ProductCard item={i} key={i.id}/>)}</div></section></main>;
}
function Metric({icon,label,value,sub,tone}){return <div className="metric-card"><span className={`metric-icon ${tone||""}`}>{icon}</span><div><small>{label}</small><strong>{value}</strong><span>{sub}</span></div></div>;}
function Status({status}){return <span className={`status status-${status.toLowerCase()}`}>{status}</span>;}

function Requests() {
  const { requests, setRequests, user, notify } = useAuth();
  const isSamePerson = (a, b) => (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
  const incoming = requests.filter(r =>
    (r.ownerEmail && r.ownerEmail === user.email) ||
    (!r.ownerEmail && isSamePerson(r.ownerName || r.owner, user.name))
  );
  const outgoing = requests.filter(r => r.requesterEmail === user.email);
  const updateStatus = (requestId, status) => {
    setRequests(old => old.map(r => r.id === requestId ? { ...r, status } : r));
    notify(status === "Approved" ? "Borrow request accepted." : "Borrow request declined.");
  };
  const RequestTable = ({ rows, incomingView }) => rows.length ? <div className="table-scroll"><table><thead><tr><th>Request ID</th><th>Item</th><th>{incomingView ? "Requested by" : "Item owner"}</th><th>Date</th><th>Deposit</th><th>Status</th><th>Action</th></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td className="id-cell">{r.id}</td><td><b>{r.item}</b></td><td>{incomingView ? (r.requesterName || "Community member") : (r.ownerName || r.owner)}</td><td>{r.date}</td><td>₹{r.deposit}</td><td><Status status={r.status}/></td><td>{incomingView && r.status === "Pending" ? <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}><button className="table-action" onClick={() => updateStatus(r.id, "Approved")}>Accept</button><button className="table-action" onClick={() => updateStatus(r.id, "Declined")}>Decline</button></div> : !incomingView && r.status === "Pending" ? <button className="table-action" onClick={() => updateStatus(r.id, "Cancelled")}>Cancel</button> : <span className="muted">—</span>}</td></tr>)}</tbody></table></div> : <div className="empty-state"><h3>{incomingView ? "No incoming requests" : "You haven't requested any items yet"}</h3><p>{incomingView ? "Requests from neighbours for your listed items will appear here." : "Browse your neighbourhood and request something you need."}</p>{!incomingView && <Link to="/browse" className="btn-primary">Explore items</Link>}</div>;
  return <main className="page container"><div className="breadcrumb"><Link to="/">Home</Link> / My requests</div><div className="page-title-row"><div><div className="eyebrow">KEEP TRACK OF YOUR SHARES</div><h1>My requests</h1><p>Accept requests for your items and track the items you want to borrow.</p></div><Link to="/browse" className="btn-primary">Find an item <ArrowRight size={16}/></Link></div><div className="panel table-panel" style={{marginBottom:"24px"}}><div className="table-tabs"><b>Incoming requests <span>{incoming.length}</span></b><span className="muted">People requesting to borrow your items</span></div><RequestTable rows={incoming} incomingView={true}/></div><div className="panel table-panel"><div className="table-tabs"><b>My borrowing requests <span>{outgoing.length}</span></b><span className="muted">Items you have requested from neighbours</span></div><RequestTable rows={outgoing} incomingView={false}/></div></main>;
}
function Transactions() {
  const {requests}=useAuth();
  return <main className="page container"><div className="breadcrumb"><Link to="/">Home</Link> / Transactions</div><div className="page-heading"><div className="eyebrow">TRANSPARENT & FAIR</div><h1>Transactions</h1><p>View your refundable security deposits and borrowing activity.</p></div><div className="transaction-summary"><div><Wallet/><small>Total deposits held</small><strong>₹800</strong><span>Demo balance</span></div><div><CheckCircle2/><small>Successfully returned</small><strong>₹500</strong><span>Refunded in demo records</span></div><div><Clock3/><small>Awaiting return</small><strong>₹300</strong><span>Pending return confirmation</span></div></div><div className="form-note"><ShieldCheck size={19}/><span>This is a frontend prototype. No real money is collected or transferred. A production version would integrate a licensed payment and escrow provider.</span></div><div className="panel table-panel"><div className="panel-heading"><h2>Deposit activity</h2><span className="muted">Based on your requests</span></div><div className="table-scroll"><table><thead><tr><th>Item</th><th>Request</th><th>Deposit</th><th>Type</th><th>Status</th></tr></thead><tbody>{requests.map(r=><tr key={r.id}><td><b>{r.item}</b></td><td>{r.id}</td><td>₹{r.deposit}</td><td>Refundable deposit</td><td><Status status={r.status}/></td></tr>)}</tbody></table></div></div></main>;
}

function Profile() {
  const {user,login,notify}=useAuth();
  const [name,setName]=useState(user.name||"");
  const [location,setLocation]=useState(user.location||"");
  const [phone,setPhone]=useState(user.phone||"");
  const save = async (e) => {
    e.preventDefault();

    try {
        const data = await api("/auth/me", "PUT", {
            name, location, phone
        });

        login({ ...user, ...data, id: data._id });
        notify("Profile updated successfully.");
    } catch (err) {
        notify(err.message);
    }
};
  return <main className="page container narrow-page"><div className="breadcrumb"><Link to="/">Home</Link> / My profile</div><div className="page-heading"><div className="eyebrow">YOUR ACCOUNT</div><h1>My profile</h1><p>Manage your details and community information.</p></div><div className="profile-card"><div className="profile-top"><div className="profile-avatar">{name?.[0]?.toUpperCase()||"U"}</div><div><h2>{name}</h2><p>{user.email}</p><span className="verified"><ShieldCheck size={14}/> Community member</span></div></div><form onSubmit={save}><label>Full name</label><input value={name} onChange={e=>setName(e.target.value)} required/><label>Email address</label><input value={user.email} disabled/><label>Phone number</label><input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Add phone number"/><label>Neighbourhood</label><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Your area"/><button className="btn-primary btn-wide">Save changes</button></form></div></main>;
}

function HowItWorks() {
  return <main className="page container"><div className="how-hero"><div className="eyebrow">A BETTER WAY TO USE WHAT WE ALREADY HAVE</div><h1>Sharing is simple.<br/><em>And it starts nearby.</em></h1><p>Community Surplus Mesh connects neighbours so useful household items don't sit idle and people don't have to buy something for a one-time need.</p><Link to="/browse" className="btn-primary">Find something to borrow <ArrowRight size={17}/></Link></div><div className="steps-grid how-steps"><Step n="01" icon={<Search/>} title="Discover nearby items" text="Browse categories or search for a specific item. Location-based discovery helps you find things in your neighbourhood."/><Step n="02" icon={<ClipboardList/>} title="Send a request" text="Choose your dates and send a request. The item owner reviews and approves the borrowing request."/><Step n="03" icon={<ShieldCheck/>} title="Borrow with confidence" text="A refundable security deposit is calculated using the borrower's trust score and helps protect the owner."/><Step n="04" icon={<Camera/>} title="Document condition" text="Timestamped before-and-after photos support fair condition checks and help resolve damage concerns."/><Step n="05" icon={<Repeat2/>} title="Return the item" text="Return the item in good condition so the deposit can be released and your trust score can grow."/><Step n="06" icon={<Leaf/>} title="Make an impact" text="Track purchases avoided, estimated savings and the positive impact of sharing resources." /></div><section className="trust-explainer"><div><div className="eyebrow">TRUST IS AT THE CENTRE</div><h2>Fair sharing starts with transparency.</h2><p>Our proposed trust score considers return condition, punctuality, ratings and transaction history. A stronger trust record can mean a lower refundable deposit.</p></div><div className="trust-score-demo"><span className="score-ring">82<small>/100</small></span><b>Example trust score</b><small>Illustrative prototype value</small><div className="score-bars"><span style={{width:"90%"}}/><span style={{width:"78%"}}/><span style={{width:"84%"}}/></div></div></section></main>;
}

function NotFound(){return <main className="page container empty-state"><span>🌿</span><h1>Looks like this path wandered off.</h1><p>Let's get you back to the community.</p><Link to="/" className="btn-primary">Back to home</Link></main>;}

export default App;

