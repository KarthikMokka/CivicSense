import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import {
  Routes,
  Route,
  Link,
  NavLink,
  useNavigate,
  useParams
} from "react-router-dom";

import {
  ShieldCheck,
  MapPin,
  Camera,
  ClipboardList,
  ArrowRight,
  Menu,
  X,
  Trash2,
  Construction,
  Droplets,
  Lightbulb,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Users,
  Activity,
  Bell,
  Eye,
  EyeOff
} from "lucide-react";

import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import API from "./api/axios";
import LocationPicker from "./components/LocationPicker";


delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});
function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const handleLanguageChange = (event) => {
    const language = event.target.value;
    i18n.changeLanguage(language);
    localStorage.setItem("civicsense-language", language);
  };

  return (
    <select
      value={i18n.resolvedLanguage || i18n.language}
      onChange={handleLanguageChange}
      aria-label="Select language"
      style={{
        padding: "9px 12px",
        borderRadius: "8px",
        border: "1px solid #dbe3ef",
        background: "#ffffff",
        color: "#1e293b",
        cursor: "pointer",
        fontSize: "14px"
      }}
    >
      <option value="en">English</option>
      <option value="te">తెలుగు</option>
      <option value="hi">हिन्दी</option>
    </select>
  );
}

// Navigation
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <Link to="/" className="brand" aria-label="CivicSense home">
        <img
          src="/civicsense-logo.png"
          alt="CivicSense"
          className="brand-logo"
        />
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <div className={`nav-links ${menuOpen ? "open" : ""}`}>
        <LanguageSwitcher />
        <NavLink to="/" onClick={() => setMenuOpen(false)}>
          Home
        </NavLink>

        <a href="/#cs-how" onClick={() => setMenuOpen(false)}>
          How It Works
        </a>

        <Link to="/login" onClick={() => setMenuOpen(false)}>
          Login
        </Link>

        <Link
          to="/register"
          className="nav-button"
          onClick={() => setMenuOpen(false)}
        >
          Get Started
        </Link>
      </div>
    </nav>
  );
}

// Landing Page
function Home() {
  const categories = [
    {
      name: "Road Damage",
      description: "Report potholes, damaged roads and unsafe footpaths.",
      icon: Construction,
      tone: "cs-tone-road"
    },
    {
      name: "Waste & Sanitation",
      description: "Flag overflowing bins, litter and sanitation concerns.",
      icon: Trash2,
      tone: "cs-tone-waste"
    },
    {
      name: "Water Issues",
      description: "Help identify leaks, drainage and water supply problems.",
      icon: Droplets,
      tone: "cs-tone-water"
    },
    {
      name: "Street Lighting",
      description: "Report broken streetlights and poorly lit public spaces.",
      icon: Lightbulb,
      tone: "cs-tone-light"
    }
  ];

  const steps = [
    {
      icon: Camera,
      eyebrow: "STEP 01",
      title: "Report the issue",
      description: "Describe the civic problem and add a photo so the issue is easy to understand."
    },
    {
      icon: MapPin,
      eyebrow: "STEP 02",
      title: "Pin the location",
      description: "Choose the place where the issue exists so it can be directed to the right team."
    },
    {
      icon: ClipboardList,
      eyebrow: "STEP 03",
      title: "Follow progress",
      description: "Check updates, see status changes and follow the report through resolution."
    }
  ];

  return (
    <main className="cs-home">
      <section className="cs-hero">
        <span className="cs-hero-orb cs-hero-orb-one" />
        <span className="cs-hero-orb cs-hero-orb-two" />

        <div className="cs-hero-inner">
          <div className="cs-hero-copy">
            <div className="cs-kicker">
              <span className="cs-kicker-dot" />
              SMARTER COMMUNITIES START HERE
            </div>

            <h1>
              Your city.
              <br />
              Your voice.
              <br />
              <span>Real change.</span>
            </h1>

            <p className="cs-hero-lead">
              CivicSense makes it easier to report local problems, keep track
              of what happens next and take part in building cleaner, safer
              communities.
            </p>

            <div className="cs-hero-actions">
              <Link to="/register" className="cs-button cs-button-primary">
                Report an issue <ArrowRight size={18} />
              </Link>
              <a href="#cs-how" className="cs-button cs-button-quiet">
                See how it works
              </a>
            </div>

            <div className="cs-trust-line">
              <ShieldCheck size={17} />
              A simple way to make your neighbourhood heard.
            </div>
          </div>

          <div className="cs-hero-art" aria-label="Illustration of civic issues on a community map">
            <div className="cs-art-topline">
              <span className="cs-live-dot" />
              COMMUNITY ISSUE OVERVIEW
              <span className="cs-art-menu">•••</span>
            </div>

            <div className="cs-map-art">
              <div className="cs-map-block cs-map-block-a" />
              <div className="cs-map-block cs-map-block-b" />
              <div className="cs-map-block cs-map-block-c" />
              <div className="cs-map-river" />
              <div className="cs-map-road cs-map-road-a" />
              <div className="cs-map-road cs-map-road-b" />
              <div className="cs-map-road cs-map-road-c" />
              <div className="cs-map-road cs-map-road-d" />
              <span className="cs-map-pin cs-map-pin-a"><MapPin size={20} /></span>
              <span className="cs-map-pin cs-map-pin-b"><MapPin size={20} /></span>
              <span className="cs-map-pin cs-map-pin-c"><MapPin size={20} /></span>
              <div className="cs-map-label">
                <span />
                Civic issue locations
              </div>
            </div>

            <div className="cs-art-bottom">
              <div className="cs-art-step">
                <span className="cs-art-icon"><Camera size={16} /></span>
                <span><b>Report</b><small>Share an issue</small></span>
              </div>
              <span className="cs-art-arrow"><ArrowRight size={16} /></span>
              <div className="cs-art-step">
                <span className="cs-art-icon"><ClipboardList size={16} /></span>
                <span><b>Track</b><small>Follow updates</small></span>
              </div>
              <span className="cs-art-arrow"><ArrowRight size={16} /></span>
              <div className="cs-art-step">
                <span className="cs-art-icon cs-art-icon-green"><CheckCircle2 size={16} /></span>
                <span><b>Resolve</b><small>See the outcome</small></span>
              </div>
            </div>

            <div className="cs-floating-note">
              <span className="cs-note-check"><CheckCircle2 size={17} /></span>
              <span><b>Your voice matters</b><small>Every report can make a difference</small></span>
            </div>
          </div>
        </div>

        <div className="cs-hero-bottom">
          <span>BUILT AROUND COMMUNITY ACTION</span>
          <div>
            <span><Camera size={15} /> Photo-based reports</span>
            <span><MapPin size={15} /> Location-aware reports</span>
            <span><Activity size={15} /> Progress tracking</span>
          </div>
        </div>
      </section>

      <section className="cs-categories" id="cs-categories">
        <div className="cs-section-wrap">
          <div className="cs-section-intro">
            <div>
              <span className="cs-section-label">WHAT CAN YOU REPORT?</span>
              <h2>Small problems.<br /><em>Stronger communities.</em></h2>
            </div>
            <p>
              From damaged roads to water leaks, help bring everyday civic
              issues to the attention of the people responsible for addressing them.
            </p>
          </div>

          <div className="cs-category-grid">
            {categories.map((item, index) => {
              const Icon = item.icon;
              return (
                <article className={`cs-category-card ${item.tone}`} key={item.name}>
                  <div className="cs-category-card-top">
                    <span className="cs-category-icon"><Icon size={25} /></span>
                    <span className="cs-category-index">0{index + 1}</span>
                  </div>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>

          <div className="cs-category-footnote">
            <span className="cs-footnote-icon"><ShieldCheck size={15} /></span>
            Have a different civic concern? Choose “Other” when submitting a report.
          </div>
        </div>
      </section>

      <section className="cs-how" id="cs-how">
        <div className="cs-section-wrap">
          <div className="cs-centered-heading">
            <span className="cs-section-label">THREE SIMPLE STEPS</span>
            <h2>From noticing to <em>making a difference.</em></h2>
            <p>
              A clear process helps residents report problems and follow what
              happens after a report is submitted.
            </p>
          </div>

          <div className="cs-timeline">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <article className="cs-timeline-item" key={step.title}>
                  <div className="cs-timeline-marker">
                    <Icon size={25} />
                    <span>0{index + 1}</span>
                  </div>
                  <div className="cs-timeline-card">
                    <span className="cs-timeline-eyebrow">{step.eyebrow}</span>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="cs-impact">
        <div className="cs-impact-inner">
          <div className="cs-impact-copy">
            <span className="cs-section-label cs-label-light">A BETTER WAY TO PARTICIPATE</span>
            <h2>Make your concern <em>count.</em></h2>
            <p>
              CivicSense brings reporting and follow-up into one place. Residents
              can submit an issue with useful details, while the responsible team
              can review reports and share progress.
            </p>
            <Link to="/register" className="cs-impact-link">
              Become part of the change <ArrowRight size={17} />
            </Link>
          </div>

          <div className="cs-impact-points">
            <div className="cs-impact-point">
              <span><Camera size={21} /></span>
              <div><b>Clearer reports</b><p>Photos and descriptions help explain the problem.</p></div>
            </div>
            <div className="cs-impact-point">
              <span><MapPin size={21} /></span>
              <div><b>Better context</b><p>Location details help identify where attention is needed.</p></div>
            </div>
            <div className="cs-impact-point">
              <span><Users size={21} /></span>
              <div><b>Visible follow-up</b><p>Residents can return to see the latest complaint status.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="cs-final-cta">
        <div className="cs-final-cta-shape" />
        <span className="cs-section-label">YOUR COMMUNITY. YOUR VOICE.</span>
        <h2>Better neighbourhoods<br /><em>start with us.</em></h2>
        <p>Join CivicSense and take the first step towards positive local change.</p>
        <Link to="/register" className="cs-button cs-button-primary">
          Get started <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="cs-footer">
        <div className="cs-footer-main">
          <div className="cs-footer-brand">
            <Link to="/" className="cs-footer-logo">
              <span><ShieldCheck size={21} /></span>
              CivicSense
            </Link>
            <p>Report. Track. Resolve.<br />Building better communities, one report at a time.</p>
          </div>

          <div className="cs-footer-column">
            <b>Explore</b>
            <a href="#cs-categories">Reportable issues</a>
            <a href="#cs-how">How it works</a>
          </div>

          <div className="cs-footer-column">
            <b>Get involved</b>
            <Link to="/login">Login</Link>
            <Link to="/register">Create an account</Link>
          </div>

          <div className="cs-footer-note">
            <span className="cs-footer-note-icon"><ShieldCheck size={20} /></span>
            <p>Every useful report helps make local concerns easier to understand and follow.</p>
          </div>
        </div>
        <div className="cs-footer-bottom">
          <span>© 2026 CivicSense. Demonstration project.</span>
          <span>Made for stronger, more connected communities.</span>
        </div>
      </footer>
    </main>
  );
}


// Login Page
function Login() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleUseCurrentLocation() {
    setError("");

    if (!navigator.geolocation) {
      setError("Your browser does not support location access. Please select a point on the map.");
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setSelectedPosition({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLocationLoading(false);
      },
      (geoError) => {
        const message = geoError.code === 1
          ? "Location permission was denied. Please allow location access or select a point on the map."
          : geoError.code === 2
            ? "Your current location could not be determined. Please select a point on the map."
            : "Location request timed out. Please try again or select a point on the map.";
        setError(message);
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    const userData = {
      email: formData.get("email").trim(),
      password: formData.get("password")
    };

    try {
      const response = await API.post("/auth/login", userData);

      // Store JWT token
      localStorage.setItem(
        "access_token",
        response.data.access_token
      );

      // Store logged-in user details
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      // Redirect based on user role
const role = response.data.user.role;

if (role === "admin") {
  navigate("/admin-dashboard");
} else {
  navigate("/dashboard");
}

    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid email or password.");
      } else {
        setError(
          err.response?.data?.detail ||
          "Unable to login. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-shell">
        <section className="login-story" aria-label="CivicSense introduction">
          <span className="login-eyebrow"><span className="login-eyebrow-dot" /> CIVICSENSE COMMUNITY</span>
          <h1>Your voice can<br /><em>change your city.</em></h1>
          <p className="login-story-copy">
            Sign in to report local issues, follow every update and see the difference your voice makes.
          </p>
          <div className="login-benefits">
            <div className="login-benefit"><span><MapPin size={19} /></span><div><b>Report local issues</b><small>Share problems where they happen</small></div></div>
            <div className="login-benefit"><span><ClipboardList size={19} /></span><div><b>Track progress</b><small>Stay informed at every step</small></div></div>
            <div className="login-benefit"><span><ShieldCheck size={19} /></span><div><b>Build better communities</b><small>Help make neighbourhoods safer</small></div></div>
          </div>
          <div className="login-story-foot"><ShieldCheck size={17} /> A simple way to make your neighbourhood heard.</div>
          <div className="login-orb login-orb-one" /><div className="login-orb login-orb-two" />
        </section>

        <section className="login-card" aria-labelledby="login-title">
          <div className="login-card-icon"><ShieldCheck size={27} /></div>
          <span className="login-card-kicker">WELCOME BACK</span>
          <h2 id="login-title">Sign in to CivicSense</h2>
          <p className="login-card-subtitle">Your community updates are just a step away.</p>

          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />

            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            {error && (
              <p className="login-error" role="alert">{error}</p>
            )}

            <button
              className="primary-button full-button login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login to your account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch login-register-link">
            Don't have an account? <Link to="/register">Create one</Link>
          </p>
          <button className="text-button login-back" onClick={() => navigate("/")}>
            <ArrowRight size={15} /> Back to Home
          </button>
          <div className="login-card-bottom"><span /> Secure access to your CivicSense account</div>
        </section>
      </div>
    </main>
  );
}

// Registration Page
function Register() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    const formData = new FormData(event.currentTarget);
    const name = formData.get("name").trim();
    const email = formData.get("email").trim();
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please check and try again.");
      return;
    }

    setLoading(true);

    const userData = { name, email, password };

    try {
      await API.post("/auth/register", userData);

      setMessage("Registration successful! Redirecting to login...");
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      if (err.response?.status === 409) {
        setError("This email is already registered.");
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Unable to register. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page register-page">
      <div className="login-shell register-shell">
        <section className="login-story register-story" aria-label="Join CivicSense">
          <span className="login-eyebrow"><span className="login-eyebrow-dot" /> JOIN YOUR COMMUNITY</span>
          <h1>Make your voice<br /><em>part of the change.</em></h1>
          <p className="login-story-copy">
            Create your CivicSense account to report local issues, follow progress and help make your neighbourhood a better place.
          </p>

          <div className="login-benefits">
            <div className="login-benefit"><span><MapPin size={19} /></span><div><b>Make reports that matter</b><small>Share local problems with useful details</small></div></div>
            <div className="login-benefit"><span><ClipboardList size={19} /></span><div><b>Follow every update</b><small>Know when your complaint moves forward</small></div></div>
            <div className="login-benefit"><span><Users size={19} /></span><div><b>Be part of the solution</b><small>Work towards cleaner, safer communities</small></div></div>
          </div>

          <div className="login-story-foot"><ShieldCheck size={17} /> One account. A stronger community.</div>
          <div className="login-orb login-orb-one" /><div className="login-orb login-orb-two" />
        </section>

        <section className="login-card register-card" aria-labelledby="register-title">
          <div className="login-card-icon"><ShieldCheck size={27} /></div>
          <span className="login-card-kicker">GET STARTED</span>
          <h2 id="register-title">Create your account</h2>
          <p className="login-card-subtitle">A better neighbourhood starts with your voice.</p>

          <form onSubmit={handleSubmit} className="login-form register-form">
            <label htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              autoComplete="name"
              minLength={2}
              maxLength={50}
              required
            />

            <label htmlFor="register-email">Email Address</label>
            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />

            <label htmlFor="register-password">Password</label>
            <div className="register-password-wrap">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
              />
              <button type="button" className="password-visibility" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <label htmlFor="register-confirm-password">Confirm Password</label>
            <div className="register-password-wrap">
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Re-enter your password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
              />
              <button type="button" className="password-visibility" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}>
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="register-password-hint">Use at least 8 characters.</p>

            {message && <p className="register-success" role="status">{message}</p>}
            {error && <p className="login-error" role="alert">{error}</p>}

            <button className="primary-button full-button login-submit" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create my account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch login-register-link">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
          <button className="text-button login-back" onClick={() => navigate("/")}>
            <ArrowRight size={15} /> Back to Home
          </button>
          <div className="login-card-bottom"><span /> Your community. Your voice. Your CivicSense.</div>
        </section>
      </div>
    </main>
  );
}

// Report Issue Page
function ReportIssue() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);

  function handleUseCurrentLocation() {
    setError("");

    if (!navigator.geolocation) {
      setError("Your browser does not support location access. Please select a point on the map.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setSelectedPosition({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLocationLoading(false);
      },
      (geolocationError) => {
        let message = "Unable to get your location. Please select a point on the map.";

        if (geolocationError.code === geolocationError.PERMISSION_DENIED) {
          message = "Location permission was denied. Allow location access in your browser, or select a point on the map.";
        } else if (geolocationError.code === geolocationError.POSITION_UNAVAILABLE) {
          message = "Your current location is unavailable. Please select a point on the map.";
        } else if (geolocationError.code === geolocationError.TIMEOUT) {
          message = "Location request timed out. Please try again or select a point on the map.";
        }

        setError(message);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  }

  // Create and clean up the local image preview URL.
  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  function handleImageChange(event) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      setImageFile(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please select a JPG, PNG, or WEBP image.");
      event.target.value = "";
      setImageFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      event.target.value = "";
      setImageFile(null);
      return;
    }

    setError("");
    setImageFile(selectedFile);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const token = localStorage.getItem("access_token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    // Send text fields and the optional image as multipart form data.
    const complaintData = new FormData(event.currentTarget);
    complaintData.set("title", String(complaintData.get("title") || "").trim());
    complaintData.set("description", String(complaintData.get("description") || "").trim());
    complaintData.set("location", String(complaintData.get("location") || "").trim());

    if (selectedPosition) {
      complaintData.set("latitude", String(selectedPosition.latitude));
      complaintData.set("longitude", String(selectedPosition.longitude));
    } else {
      complaintData.delete("latitude");
      complaintData.delete("longitude");
    }

    setLoading(true);
    try {
      await API.post("/complaints/", complaintData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      });
      navigate("/dashboard", { state: { complaintSubmitted: true } });
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
      } else {
        setError(
          err.response?.data?.detail ||
          "Unable to submit your report. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card report-card">
        <ClipboardList size={42} className="auth-icon" />
        <h1>Report a Civic Issue</h1>
        <p>Tell us about the problem in your neighbourhood.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="complaint-title">Issue Title</label>
          <input
            id="complaint-title"
            type="text"
            name="title"
            placeholder="e.g. Large pothole near main road"
            minLength={5}
            maxLength={100}
            required
          />

          <label htmlFor="complaint-category">Category</label>
          <select className="report-field" id="complaint-category" name="category" defaultValue="" required>
            <option value="" disabled>Select an issue category</option>
            <option value="Road Damage">Road Damage</option>
            <option value="Garbage">Garbage</option>
            <option value="Water Leakage">Water Leakage</option>
            <option value="Streetlights">Streetlights</option>
            <option value="Other">Other</option>
          </select>

          <label htmlFor="complaint-description">Description</label>
          <textarea
            className="report-field report-textarea"
            id="complaint-description"
            name="description"
            placeholder="Describe the issue and how it affects the area..."
            minLength={10}
            maxLength={1000}
            rows={5}
            required
          />

          <label htmlFor="complaint-location">Location</label>
          <input
            id="complaint-location"
            type="text"
            name="location"
            placeholder="e.g. Kukatpally, Hyderabad"
            minLength={3}
            maxLength={200}
            required
          />

          <div className="report-location-section">
            <div className="report-location-heading">
              <span className="report-step-number">1</span>
              <div>
                <strong>Pin the issue location</strong>
                <p>Use your current location or select the exact spot on the map.</p>
              </div>
            </div>
            <button
              type="button"
              className="text-button report-location-button"
              onClick={handleUseCurrentLocation}
              disabled={locationLoading}
            >
              {locationLoading ? "Getting your location..." : "Use My Current Location"}
            </button>
            <LocationPicker
              position={selectedPosition}
              onPositionChange={setSelectedPosition}
            />
            {selectedPosition && (
              <button
                type="button"
                className="text-button report-clear-location"
                onClick={() => setSelectedPosition(null)}
              >
                Clear selected coordinates
              </button>
            )}
          </div>

          <div className="report-upload-section">
            <div className="report-upload-heading">
              <span className="report-step-number">2</span>
              <div>
                <strong>Add a photo <span>(optional)</span></strong>
                <p>A clear photo helps the team understand the issue.</p>
              </div>
            </div>
          <label htmlFor="complaint-image" className="report-upload-control">
            <span className="report-upload-icon"><Camera size={20} /></span>
            <span><strong>Choose an image</strong><small>JPG, PNG or WEBP · Maximum 5 MB</small></span>
          </label>
          <input
            id="complaint-image"
            className="report-file-input"
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />
          {imagePreview && (
            <div className="report-image-preview">
              <img
                src={imagePreview}
                alt="Selected complaint preview"
                style={{
                  display: "block",
                  width: "100%",
                  maxHeight: "240px",
                  objectFit: "cover",
                  borderRadius: "10px",
                  border: "1px solid #dbe3ef"
                }}
              />
              <button
                type="button"
                className="text-button report-remove-photo"
                onClick={() => {
                  setImageFile(null);
                  const input = document.getElementById("complaint-image");
                  if (input) input.value = "";
                }}
              >
                Remove photo
              </button>
            </div>
          )}

          {error && <p className="report-error" role="alert">{error}</p>}

          </div>

          <button
            className="primary-button full-button report-submit-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Submitting Report..." : "Submit Report"}
          </button>
        </form>

        <button className="text-button" onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}


// Shared notification center for citizen and admin dashboards.
function NotificationCenter() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const notificationRef = useRef(null);

  async function fetchNotifications() {
    const token = localStorage.getItem("access_token");
    if (!token) return;

    try {
      setLoadingNotifications(true);
      setNotificationError("");
      const response = await API.get("/notifications/", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unread_count || 0);
    } catch (err) {
      setNotificationError(
        err.response?.data?.detail || t("notificationLoadError")
      );
    } finally {
      setLoadingNotifications(false);
    }
  }

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Close the panel when the user clicks elsewhere or presses Escape.
  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  async function markAsRead(notificationId) {
    const token = localStorage.getItem("access_token");
    if (!token) return;

    const selected = notifications.find(item => item.id === notificationId);
    if (!selected || selected.is_read) return;

    try {
      await API.patch(
        `/notifications/${notificationId}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotifications(previous => previous.map(item =>
        item.id === notificationId ? { ...item, is_read: true } : item
      ));
      setUnreadCount(previous => Math.max(0, previous - 1));
    } catch (err) {
      setNotificationError(
        err.response?.data?.detail || t("markNotificationReadError")
      );
    }
  }

  async function markAllAsRead() {
    const token = localStorage.getItem("access_token");
    if (!token || unreadCount === 0) return;

    try {
      await API.patch(
        "/notifications/read-all",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotifications(previous => previous.map(item => ({ ...item, is_read: true })));
      setUnreadCount(0);
      setNotificationError("");
    } catch (err) {
      setNotificationError(
        err.response?.data?.detail || t("markAllNotificationsReadError")
      );
    }
  }

  return (
    <div
      ref={notificationRef}
      className={`cs-notification-center${isOpen ? " is-open" : ""}`}
    >
      <button
        type="button"
        className="cs-notification-trigger"
        onClick={() => {
          const nextOpen = !isOpen;
          setIsOpen(nextOpen);
          if (nextOpen) fetchNotifications();
        }}
        aria-label={`${t("notifications")}${unreadCount ? `, ${unreadCount} ${t("unread")}` : ""}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <Bell size={19} aria-hidden="true" />
        <span>{t("notifications")}</span>
        {unreadCount > 0 && (
          <span className="cs-notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          className="cs-notification-panel"
          role="dialog"
          aria-label={t("notifications")}
        >
          <div className="cs-notification-panel-header">
            <div>
              <strong>{t("notifications")}</strong>
              <span>{unreadCount > 0 ? t("unreadCount", { count: unreadCount }) : t("allCaughtUp")}</span>
            </div>
            <div className="cs-notification-panel-tools">
              <button type="button" onClick={fetchNotifications} disabled={loadingNotifications}>
                {loadingNotifications ? t("refreshing") : t("refresh")}
              </button>
              <button
                type="button"
                className="cs-notification-close"
                onClick={() => setIsOpen(false)}
                aria-label={t("closeNotifications")}
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {unreadCount > 0 && (
            <div className="cs-notification-bulk">
              <button type="button" onClick={markAllAsRead}>
                {t("markAllAsRead")}
              </button>
            </div>
          )}

          {notificationError && (
            <p className="cs-notification-error" role="alert">{notificationError}</p>
          )}

          <div className="cs-notification-list" aria-live="polite">
            {loadingNotifications && notifications.length === 0 && (
              <div className="cs-notification-state">
                <span className="cs-notification-spinner" />
                <p>{t("loadingNotifications")}</p>
              </div>
            )}

            {!loadingNotifications && notifications.length === 0 && !notificationError && (
              <div className="cs-notification-state">
                <span className="cs-notification-empty-icon"><Bell size={20} /></span>
                <strong>{t("noNotificationsYet")}</strong>
                <p>{t("notificationUpdatesDescription")}</p>
              </div>
            )}

            {notifications.map(notification => (
              <article
                key={notification.id}
                className={`cs-notification-item${notification.is_read ? "" : " is-unread"}`}
              >
                <span className="cs-notification-item-dot" aria-hidden="true" />
                <div className="cs-notification-item-content">
                  <p>{notification.message}</p>
                  <time>
                    {notification.created_at
                      ? new Date(notification.created_at).toLocaleString()
                      : ""}
                  </time>
                  <div className="cs-notification-item-actions">
                    {notification.complaint_id && (
                      <Link
                        to={`/complaints/${notification.complaint_id}`}
                        onClick={() => {
                          if (!notification.is_read) markAsRead(notification.id);
                          setIsOpen(false);
                        }}
                      >
                        {t("viewComplaint")} <span aria-hidden="true">→</span>
                      </Link>
                    )}
                    {!notification.is_read && (
                      <button type="button" onClick={() => markAsRead(notification.id)}>
                        {t("markAsRead")}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="cs-notification-panel-footer">
            <span>{t("notificationCount", { count: notifications.length })}</span>
            <button type="button" onClick={() => setIsOpen(false)}>{t("close")}</button>
          </div>
        </section>
      )}
    </div>
  );
}

// Citizen Dashboard
function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
const [complaints, setComplaints] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

  // Fetch user profile and complaints
  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    async function fetchDashboard() {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${token}`
          }
        };

        const [userResponse, complaintsResponse] =
          await Promise.all([
            API.get("/auth/me", config),
            API.get("/complaints/my", config)
          ]);

        setUser(userResponse.data.user);
        setComplaints(complaintsResponse.data.complaints);

      } catch (err) {
        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
        } else {
          setError(
            t("citizenDashboardLoadError")
          );
        }
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [navigate]);

  // Logout
  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  // Calculate live statistics
  const totalComplaints = complaints.length;

  const pendingComplaints = complaints.filter(
    complaint =>
      ["Submitted", "Under Review", "Assigned"].includes(
        complaint.status
      )
  ).length;

  const inProgressComplaints = complaints.filter(
    complaint => complaint.status === "In Progress"
  ).length;

  const resolvedComplaints = complaints.filter(
    complaint => complaint.status === "Resolved"
  ).length;

  if (loading) {
    return (
      <div className="dashboard cs-citizen-dashboard">
        {t("loading")} {t("dashboard")}...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard cs-citizen-dashboard" role="alert">
        {error}
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="dashboard cs-citizen-dashboard">

      <div className="dashboard-header cs-dashboard-header">
        <div>
          <span className="eyebrow">{t("citizenPortal")}</span>
          <h1>{t("welcome")}, {user.name}!</h1>
          <p>{t("citizenDashboardDescription")}</p>
        </div>

        <div className="cs-dashboard-actions" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <NotificationCenter />
          <Link to="/report-issue" className="primary-button">
            {t("reportIssue")}
          </Link>

          <button
            className="text-button"
            onClick={handleLogout}
            style={{ marginLeft: "12px" }}
          >
            {t("logout")}
          </button>
        </div>
      </div>

      {/* Live Complaint Statistics */}
      <div className="stats-grid">

        <div className="stat-card cs-stat-card">
          <ClipboardList />
          <h2>{totalComplaints}</h2>
          <p>{t("totalComplaints")}</p>
        </div>

        <div className="stat-card cs-stat-card">
          <Clock3 />
          <h2>{pendingComplaints}</h2>
          <p>{t("pendingIssues")}</p>
        </div>

        <div className="stat-card cs-stat-card">
          <Activity />
          <h2>{inProgressComplaints}</h2>
          <p>{t("inProgress")}</p>
        </div>

        <div className="stat-card cs-stat-card">
          <CheckCircle2 />
          <h2>{resolvedComplaints}</h2>
          <p>{t("resolved")}</p>
        </div>

      </div>

      {/* Dynamic Complaint List */}
      <div className="complaint-table cs-complaint-panel">
        <div className="cs-complaint-panel-heading">
          <div>
            <span className="cs-panel-eyebrow">{t("yourActivity")}</span>
            <h2>{t("myComplaints")}</h2>
            <p>{t("trackReportedIssues")}</p>
          </div>
          <span className="cs-complaint-count">{t("complaintCount", { count: complaints.length })}</span>
        </div>

        {complaints.length === 0 ? (
          <p>{t("noComplaintsYet")}</p>
        ) : (
          complaints.map(complaint => (
            <div
              className="complaint-row cs-complaint-row"
              key={complaint.id}
            >
              <div>
                <strong>{complaint.title}</strong>
                <Link to={`/complaints/${complaint.id}`}className="text-button">{t("viewDetails")} →</Link>
                <small>
                  {complaint.id.slice(-6).toUpperCase()}
                  {" · "}
                  {complaint.category}
                </small>

                <small>
                  <MapPin size={13} />
                  {" "}{complaint.location}
                </small>

                {complaint.image_url && (
                  <a
                    href={complaint.image_url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: "inline-block", marginTop: "10px" }}
                  >
                    <img
                      src={complaint.image_url}
                      alt={`Photo for ${complaint.title}`}
                      style={{
                        width: "110px",
                        height: "78px",
                        objectFit: "cover",
                        borderRadius: "8px",
                        border: "1px solid #dbe3ef"
                      }}
                    />
                  </a>
                )}
              </div>

              <span
                className={`status ${complaint.status
                  .toLowerCase()
                  .replaceAll(" ", "-")}`}
              >
                {complaint.status === "Submitted"
                  ? t("statusSubmitted")
                  : complaint.status === "In Progress"
                  ? t("statusInProgress")
                  : complaint.status === "Resolved"
                  ? t("statusResolved")
                  : complaint.status === "Under Review"
                  ? t("statusUnderReview")
                  : complaint.status === "Assigned"
                  ? t("statusAssigned")
                  : complaint.status}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="dashboard-note cs-dashboard-note">
        <AlertCircle size={18} />
        {t("citizenDashboardNote")}
      </div>

    </div>
  );
}

// Complaint Details Page
function ComplaintDetails() {
  const { complaintId } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    async function fetchComplaintDetails() {
      try {
        const response = await API.get(`/complaints/${complaintId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setComplaint(response.data);

        try {
          const historyResponse = await API.get(
            `/complaints/${complaintId}/history`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setHistory(historyResponse.data.history || []);
        } catch (historyErr) {
          console.error("History loading error:", historyErr);
          setHistoryError("Unable to load complaint status history.");
        } finally {
          setHistoryLoading(false);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
        } else if (err.response?.status === 404) {
          setError("Complaint not found or you don't have access to it.");
        } else if (err.response?.status === 403) {
          setError("You don't have permission to view this complaint.");
        } else {
          setError("Unable to load complaint details. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchComplaintDetails();
  }, [complaintId, navigate]);

  if (loading) {
    return <div className="dashboard cs-complaint-detail-state">Loading complaint details...</div>;
  }

  if (error) {
    return (
      <div className="dashboard cs-complaint-detail-state">
        <p role="alert">{error}</p>
        <button className="primary-button" onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  if (!complaint) return null;

  const beforeImage = complaint.before_image_url || complaint.image_url;
  const hasResolutionProof = Boolean(
    beforeImage && complaint.after_image_url && complaint.resolution_note
  );

  return (
    <main className="dashboard cs-complaint-detail">
      <div className="cs-detail-topline">
        <button className="cs-detail-back" onClick={() => navigate(-1)}>
          <span aria-hidden="true">←</span> Back to Dashboard
        </button>
        <span className="cs-detail-eyebrow">COMPLAINT DETAILS</span>
      </div>

      <header className="cs-detail-header">
        <div className="cs-detail-heading">
          <span className="cs-detail-kicker">CIVICSENSE · ISSUE TRACKING</span>
          <h1>{complaint.title}</h1>
          <p>Complaint ID <span>{complaint.id}</span></p>
        </div>
        <span className={`status ${complaint.status.toLowerCase().replaceAll(" ", "-")}`}>
          {complaint.status}
        </span>
      </header>

      <section className="cs-detail-card cs-detail-overview">
        <div className="cs-detail-card-heading">
          <div>
            <span className="cs-detail-eyebrow">REPORT SUMMARY</span>
            <h2>Issue information</h2>
          </div>
          <span className="cs-detail-category">{complaint.category}</span>
        </div>

        <p className="cs-detail-description">{complaint.description}</p>

        <div className="cs-detail-meta-grid">
          <div className="cs-detail-meta">
            <span>Location</span>
            <strong>{complaint.location || "Not provided"}</strong>
          </div>
          <div className="cs-detail-meta">
            <span>Submitted</span>
            <strong>{new Date(complaint.created_at).toLocaleString()}</strong>
          </div>
          <div className="cs-detail-meta">
            <span>Last updated</span>
            <strong>{complaint.updated_at ? new Date(complaint.updated_at).toLocaleString() : "Not updated yet"}</strong>
          </div>
        </div>

        {complaint.image_url && (
          <div className="cs-detail-original">
            <div className="cs-detail-section-title">
              <h3>Originally reported photo</h3>
              <span>Submitted evidence</span>
            </div>
            <a href={complaint.image_url} target="_blank" rel="noreferrer" className="cs-detail-image-link">
              <img src={complaint.image_url} alt={`Original complaint: ${complaint.title}`} />
            </a>
          </div>
        )}
      </section>

      <section className="cs-detail-card cs-detail-proof">
        <div className="cs-detail-card-heading">
          <div>
            <span className="cs-detail-eyebrow">WORK COMPLETION</span>
            <h2>Resolution proof</h2>
          </div>
          <span className={`cs-detail-proof-state ${hasResolutionProof ? "is-complete" : ""}`}>
            {hasResolutionProof ? "Proof submitted" : "Awaiting proof"}
          </span>
        </div>

        {hasResolutionProof ? (
          <>
            <div className="cs-detail-resolution-note">
              <span>Resolution note</span>
              <p>{complaint.resolution_note}</p>
            </div>
            <div className="cs-detail-proof-dates">
              <div><span>Proof uploaded</span><strong>{complaint.proof_uploaded_at ? new Date(complaint.proof_uploaded_at).toLocaleString() : "Not available"}</strong></div>
              <div><span>Resolved on</span><strong>{complaint.resolved_at ? new Date(complaint.resolved_at).toLocaleString() : "Not available"}</strong></div>
            </div>
            <div className="cs-detail-before-after">
              <article className="cs-detail-photo-card">
                <div className="cs-detail-photo-heading"><span className="cs-photo-dot before-dot" />Before</div>
                <a href={beforeImage} target="_blank" rel="noreferrer">
                  <img src={beforeImage} alt="Before resolution" />
                </a>
                <p>Original reported condition</p>
              </article>
              <article className="cs-detail-photo-card">
                <div className="cs-detail-photo-heading"><span className="cs-photo-dot after-dot" />After</div>
                <a href={complaint.after_image_url} target="_blank" rel="noreferrer">
                  <img src={complaint.after_image_url} alt="After resolution" />
                </a>
                <p>Completed work evidence</p>
              </article>
            </div>
          </>
        ) : (
          <div className="cs-detail-proof-empty">
            <span className="cs-detail-empty-mark">✓</span>
            <p>{complaint.status === "Resolved"
              ? "Resolution proof is not available for this complaint."
              : "Resolution photos and notes will appear here once the complaint is resolved."}</p>
          </div>
        )}
      </section>

      <section className="cs-detail-card cs-detail-history">
        <div className="cs-detail-card-heading">
          <div>
            <span className="cs-detail-eyebrow">PROGRESS UPDATES</span>
            <h2>Status history</h2>
          </div>
          <span className="cs-detail-history-count">{history.length} updates</span>
        </div>

        {historyLoading && <p className="cs-detail-muted">Loading status history...</p>}
        {historyError && <p className="cs-detail-error" role="alert">{historyError}</p>}
        {!historyLoading && !historyError && history.length === 0 && (
          <p className="cs-detail-muted">No status history available yet.</p>
        )}
        {!historyLoading && !historyError && history.length > 0 && (
          <ol className="cs-detail-timeline">
            {history.map((item, index) => (
              <li className="cs-detail-timeline-item" key={`${item.changed_at}-${index}`}>
                <span className={`cs-detail-timeline-marker ${index === history.length - 1 ? "is-latest" : ""}`} />
                <div className="cs-detail-timeline-content">
                  <div className="cs-detail-timeline-top">
                    <h3>{item.new_status}</h3>
                    <time>{new Date(item.changed_at).toLocaleString()}</time>
                  </div>
                  <p>{item.previous_status ? `${item.previous_status} → ${item.new_status}` : "Complaint submitted"}</p>
                  <span>Updated by {item.changed_by}</span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}


function AdminComplaintsMap({ complaints = [] }) {
  const { t } = useTranslation();
  // Keep only complaints with real, valid geographic coordinates.
  const mappedComplaints = complaints.filter((complaint) => {
    const rawLat = complaint.latitude;
    const rawLng = complaint.longitude;

    // Reject missing or empty coordinates before converting to numbers.
    if (
      rawLat === null ||
      rawLat === undefined ||
      rawLat === "" ||
      rawLng === null ||
      rawLng === undefined ||
      rawLng === ""
    ) {
      return false;
    }

    const lat = Number(rawLat);
    const lng = Number(rawLng);

    return (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  });

  // Default map location: Hyderabad.
  const defaultCenter = [17.385, 78.4867];

  // Center the map around the first complaint with valid coordinates.
  const mapCenter = mappedComplaints.length > 0
    ? [
        Number(mappedComplaints[0].latitude),
        Number(mappedComplaints[0].longitude)
      ]
    : defaultCenter;

  return (
    <section className="admin-map-section">
      <div className="admin-map-heading">
        <div>
          <span className="admin-map-eyebrow">{t("locationOverview")}</span>
          <h2>{t("reportedIssuesMap")}</h2>
          <p>{t("mapDescription")}</p>
        </div>
        <span className="admin-map-count">
          {mappedComplaints.length} {t(mappedComplaints.length === 1 ? "mappedIssue" : "mappedIssues")}
        </span>
      </div>

      {mappedComplaints.length > 0 ? (
        <MapContainer
          center={mapCenter}
          zoom={12}
          scrollWheelZoom={false}
          className="admin-complaints-map"
        >
          <TileLayer
            attribution='Tiles &copy; Esri &mdash; Sources: Esri, HERE, Garmin, USGS, NOAA'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
          />

          {mappedComplaints.map((complaint) => (
            <Marker
              key={complaint.id || `${complaint.latitude}-${complaint.longitude}`}
              position={[Number(complaint.latitude), Number(complaint.longitude)]}
            >
              <Popup>
                <strong>{complaint.title || "Civic issue"}</strong>
                <br />
                {complaint.category || "Uncategorized"}
                <br />
                Status: {complaint.status || "Unknown"}
                {complaint.location && (
                  <>
                    <br />
                    {complaint.location}
                  </>
                )}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      ) : (
        <div className="admin-map-empty">
          <span className="admin-map-empty-icon">⌖</span>
          <strong>{t("noLocationPins")}</strong>
          <p>{t("mapEmptyDescription")}</p>
        </div>
      )}
    </section>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    submitted: 0,
    in_progress: 0,
    resolved: 0
  });
  const [complaints, setComplaints] = useState([]);
  const [analytics, setAnalytics] = useState({
  total_complaints: 0,
  resolution_rate: 0,
  status_distribution: {
    submitted: 0,
    in_progress: 0,
    resolved: 0
  },
  category_breakdown: [],
  monthly_trends: []
});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [departmentSelections, setDepartmentSelections] = useState({});
  const [departmentUpdatingId, setDepartmentUpdatingId] = useState(null);
  const [departmentMessage, setDepartmentMessage] = useState("");
  const [departmentError, setDepartmentError] = useState("");

const [proofBeforeFiles, setProofBeforeFiles] = useState({});
const [proofAfterFiles, setProofAfterFiles] = useState({});
const [proofNotes, setProofNotes] = useState({});
const [proofUploadingId, setProofUploadingId] = useState(null);
const [proofError, setProofError] = useState("");
const [proofSuccess, setProofSuccess] = useState("");

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Fetch admin profile, statistics and all complaints
  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    async function fetchAdminDashboard() {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${token}`
          }
        };

        const [userResponse,statsResponse,complaintsResponse,analyticsResponse] = await Promise.all([
  API.get("/auth/me", config),
  API.get("/admin/stats", config),
  API.get("/admin/complaints", config),
  API.get("/admin/analytics", config)
]);

        const currentAdmin = userResponse.data.user;

        if (currentAdmin.role !== "admin") {
          navigate("/dashboard", { replace: true });
          return;
        }

        setAdmin(currentAdmin);
        setStats({
  total: statsResponse.data.total_complaints,
  submitted: statsResponse.data.submitted,
  in_progress: statsResponse.data.in_progress,
  resolved: statsResponse.data.resolved
});


setAnalytics(analyticsResponse.data);

        const complaintData =
          complaintsResponse.data.complaints ??
          complaintsResponse.data;

        setComplaints(complaintData);

      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
        } else if (err.response?.status === 403) {
          setError("You don't have permission to access this dashboard.");
        } else {
          setError("Unable to load admin dashboard. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchAdminDashboard();
  }, [navigate]);

  // Update complaint status
  async function handleStatusChange(complaintId, newStatus) {
    const token = localStorage.getItem("access_token");

    try {
      setUpdatingId(complaintId);
      setError("");

      await API.patch(
        `/admin/complaints/${complaintId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      // Update the complaint displayed on screen
      setComplaints(previous =>
        previous.map(complaint =>
          complaint.id === complaintId
            ? { ...complaint, status: newStatus }
            : complaint
        )
      );

      // Refresh statistics after status update
      const statsResponse = await API.get("/admin/stats", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

   
      setStats({
        
  total: statsResponse.data.total_complaints,
  submitted: statsResponse.data.submitted,
  in_progress: statsResponse.data.in_progress,resolved: statsResponse.data.resolved

  
});



const analyticsResponse = await API.get("/admin/analytics", {
  headers: {
    Authorization: `Bearer ${token}`
  }
});

setAnalytics(analyticsResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update complaint status."
      );
    } finally {
      setUpdatingId(null);
    }
  }


  // Assign a department to a complaint
  async function handleDepartmentChange(complaintId) {
    const token = localStorage.getItem("access_token");
    const department = departmentSelections[complaintId];

    if (!department) {
      setDepartmentError("Please select a department.");
      setDepartmentMessage("");
      return;
    }

    try {
      setDepartmentUpdatingId(complaintId);
      setDepartmentError("");
      setDepartmentMessage("");

      const response = await API.patch(
        `/admin/complaints/${complaintId}/department`,
        { department },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setComplaints(previous =>
        previous.map(complaint =>
          complaint.id === complaintId
            ? { ...complaint, department }
            : complaint
        )
      );

      setDepartmentMessage(
        response.data.message || "Department assigned successfully."
      );
    } catch (err) {
      const detail = err.response?.data?.detail;
      const errorMessage = Array.isArray(detail)
        ? detail.map(item => item.msg || "Invalid department value.").join(" ")
        : typeof detail === "string"
          ? detail
          : "Unable to assign department.";

      setDepartmentError(errorMessage);
    } finally {
      setDepartmentUpdatingId(null);
    }
  }

  // Upload Before and After resolution proof
  async function handleResolutionProofUpload(complaint) {
    const complaintId = complaint.id;
    const token = localStorage.getItem("access_token");
  
    const beforeImage = proofBeforeFiles[complaintId];
    const afterImage = proofAfterFiles[complaintId];
    const resolutionNote = (proofNotes[complaintId] || "").trim();
  
    if (!complaint.image_url && !beforeImage) {
      setProofError("Please upload a Before photo.");
      return;
    }
  
    if (!afterImage) {
      setProofError("Please upload an After photo.");
      return;
    }
  
    if (resolutionNote.length < 10) {
      setProofError("Resolution note must contain at least 10 characters.");
      return;
    }
  
    const formData = new FormData();
  
    if (beforeImage) {
      formData.append("before_image", beforeImage);
    }
  
    formData.append("after_image", afterImage);
    formData.append("resolution_note", resolutionNote);
  
    try {
      setProofUploadingId(complaintId);
      setProofError("");
      setProofSuccess("");
  
      const response = await API.post(
        `/admin/complaints/${complaintId}/resolution-proof`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
  
      setComplaints(previous =>
        previous.map(item =>
          item.id === complaintId
            ? {
                ...item,
                before_image_url: response.data.before_image_url,
                after_image_url: response.data.after_image_url,
                resolution_note: response.data.resolution_note
              }
            : item
        )
      );
  
      setProofBeforeFiles(previous => ({
        ...previous,
        [complaintId]: null
      }));
  
      setProofAfterFiles(previous => ({
        ...previous,
        [complaintId]: null
      }));
  
      setProofNotes(previous => ({
        ...previous,
        [complaintId]: ""
      }));
  
      setProofSuccess(
        "Resolution proof uploaded successfully. You can now mark this complaint as Resolved."
      );
  
    } catch (err) {
      setProofError(
        err.response?.data?.detail ||
        "Unable to upload resolution proof. Please try again."
      );
  
    } finally {
      setProofUploadingId(null);
    }
  }

// Search and filter complaints
const filteredComplaints = complaints.filter((complaint) => {
  const search = searchTerm.toLowerCase().trim();

  const matchesSearch =!search ||
  complaint.title?.toLowerCase().includes(search) ||
  complaint.citizen?.name?.toLowerCase().includes(search) ||
  complaint.citizen?.email?.toLowerCase().includes(search) ||
  complaint.location?.toLowerCase().includes(search);

  const matchesStatus =
    statusFilter === "All" ||
    complaint.status === statusFilter;

  const matchesCategory =
    categoryFilter === "All" ||
    complaint.category === categoryFilter;

  return matchesSearch && matchesStatus && matchesCategory;
});

// Clear all filters
function clearFilters() {
  setSearchTerm("");
  setStatusFilter("All");
  setCategoryFilter("All");
}

  // Logout
  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  if (loading) {
    return <div className="dashboard">{t("loading")} {t("adminDashboard")}...</div>;
  }

  if (error && !admin) {
    return <div className="dashboard" role="alert">{error}</div>;
  }

  if (!admin) {
    return null;
  }

  return (
    <div className="dashboard admin-dashboard">

      <div className="dashboard-header admin-dashboard-header">
        <div>
          <span className="eyebrow">{t("administrationPortal")}</span>
          <h1>{t("welcomeAdmin")}, {admin.name}!</h1>
          <p>{t("adminDescription")}</p>
        </div>

        <div className="cs-dashboard-actions admin-dashboard-actions" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <NotificationCenter />
          <button className="text-button" onClick={handleLogout}>
            {t("logout")}
          </button>
        </div>
      </div>

      {/* Admin Statistics */}
      <div className="stats-grid admin-stats-grid">

        <div className="stat-card">
          <ClipboardList />
          <h2>{stats.total}</h2>
          <p>{t("totalComplaints")}</p>
        </div>

        <div className="stat-card">
          <Clock3 />
          <h2>{stats.submitted}</h2>
          <p>{t("submitted")}</p>
        </div>

        <div className="stat-card">
          <Activity />
          <h2>{stats.in_progress}</h2>
          <p>{t("inProgress")}</p>
        </div>

        <div className="stat-card">
          <CheckCircle2 />
          <h2>{stats.resolved}</h2>
          <p>{t("resolved")}</p>
        </div>

      </div>



{/* Interactive map of geolocated complaints */}
      <AdminComplaintsMap complaints={complaints} />

      {/* Admin Analytics */}
<div className="complaint-table admin-panel admin-analytics">
  <div className="admin-panel-heading">
    <span className="admin-panel-eyebrow">{t("performanceOverview")}</span>
    <h2>{t("complaintAnalytics")}</h2>
    <p>{t("resolutionProgress")}</p>
  </div>

  <div className="stats-grid">
    <div className="stat-card">
      <Activity />
      <h2>{analytics.resolution_rate}%</h2>
      <p>{t("resolutionRate")}</p>
    </div>

    <div className="stat-card">
      <CheckCircle2 />
      <h2>{analytics.status_distribution.resolved}</h2>
      <p>{t("resolvedComplaints")}</p>
    </div>

    <div className="stat-card">
      <Clock3 />
      <h2>{analytics.status_distribution.submitted}</h2>
      <p>{t("awaitingAction")}</p>
    </div>

    <div className="stat-card">
      <ClipboardList />
      <h2>{analytics.total_complaints}</h2>
      <p>{t("analyticsTotal")}</p>
    </div>
  </div>

  <h3>{t("categoryBreakdown")}</h3>

  {analytics.category_breakdown.length === 0 ? (
    <p>{t("noCategoryData")}</p>
  ) : (
    analytics.category_breakdown.map((item) => {
      const maxCount = Math.max(
        ...analytics.category_breakdown.map(category => category.count),
        1
      );

      return (
        <div key={item.category} style={{ marginBottom: "16px" }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between"
          }}>
            <strong>{item.category}</strong>
            <span>{item.count}</span>
          </div>

          <progress
            value={item.count}
            max={maxCount}
            style={{ width: "100%" }}
          />
        </div>
      );
    })
  )}

  <h3>{t("monthlyTrends")}</h3>

  {analytics.monthly_trends.map((item) => {
    const maxCount = Math.max(
      ...analytics.monthly_trends.map(month => month.count),
      1
    );

    const monthLabel = new Date(
      `${item.month}-01T00:00:00`
    ).toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric"
    });

    return (
      <div key={item.month} style={{ marginBottom: "16px" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between"
        }}>
          <strong>{monthLabel}</strong>
          <span>{item.count} complaints</span>
        </div>

        <progress
          value={item.count}
          max={maxCount}
          style={{ width: "100%" }}
        />
      </div>
    );
  })}



</div>


      {/* All Complaints */}
<div className="complaint-table admin-panel admin-complaints-panel">

  <div className="admin-panel-heading">
    <span className="admin-panel-eyebrow">{t("caseManagement")}</span>
    <h2>{t("allCitizenComplaints")}</h2>
    <p>{t("reviewReports")}</p>
  </div>

  {/* Search and Filters */}
  <div className="admin-filters">

    <input
      type="text"
      placeholder={t("searchComplaintsPlaceholder")}
      value={searchTerm}
      onChange={(event) => setSearchTerm(event.target.value)}
      className="admin-search"
    />

    <select
      value={statusFilter}
      onChange={(event) => setStatusFilter(event.target.value)}
      className="admin-filter-select"
    >
      <option value="All">{t("allStatuses")}</option>
      <option value="Submitted">Submitted</option>
      <option value="In Progress">In Progress</option>
      <option value="Resolved">Resolved</option>
    </select>

    <select
      value={categoryFilter}
      onChange={(event) => setCategoryFilter(event.target.value)}
      className="admin-filter-select"
    >
      <option value="All">{t("allCategories")}</option>
      <option value="Road Damage">Road Damage</option>
      <option value="Garbage">Garbage</option>
      <option value="Water Leakage">Water Leakage</option>
      <option value="Streetlights">Streetlights</option>
      <option value="Other">Other</option>
    </select>

    <button
      type="button"
      className="clear-filter-button"
      onClick={clearFilters}
    >
      {t("clearFilters")}
    </button>

  </div>

  <p className="filter-results">
    {t("showingComplaints", { shown: filteredComplaints.length, total: complaints.length })}
  </p>

        {error && (
          <p role="alert" style={{ color: "red" }}>{error}</p>
        )}

        {complaints.length === 0 ? (
  <p>{t("noComplaintsSubmitted")}</p>
) : filteredComplaints.length === 0 ? (
  <p>{t("noComplaintsMatch")}</p>
) : (
  filteredComplaints.map(complaint => (
            <div className="complaint-row admin-complaint-card" key={complaint.id}>

              <div className="complaint-details">
                <strong>{complaint.title}</strong>
                <Link
  to={`/complaints/${complaint.id}`}
  className="text-button"
>
  {t("viewDetails")} →
</Link>
                <small>
                  {complaint.category} ·
                  {" "}ID: {complaint.id.slice(-6).toUpperCase()}
                </small>

                <small>
                  <MapPin size={13} />
                  {" "}{complaint.location}
                </small>

                <p>{complaint.description}</p>

                <small>
                  <Users size={13} />
                  {" "}{complaint.citizen?.name || "Unknown citizen"}
                  {" · "}
                  {complaint.citizen?.email || "No email"}
                </small>

                {complaint.image_url && (
                  <a
                    href={complaint.image_url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: "inline-block", marginTop: "10px" }}
                  >
                    <img
                      src={complaint.image_url}
                      alt={`Evidence for ${complaint.title}`}
                      style={{
                        width: "130px",
                        height: "90px",
                        objectFit: "cover",
                        borderRadius: "8px",
                        border: "1px solid #dbe3ef"
                      }}
                    />
                  </a>
                )}

                {/* Resolution proof upload form */}
                {complaint.status === "In Progress" && !complaint.after_image_url && (
                  <div className="admin-proof-form">
                    <div className="admin-proof-heading">
                      <span className="admin-proof-step">{t("proofOfCompletion")}</span>
                      <h3>{t("uploadResolutionProof")}</h3>
                    </div>
                    <p>
                      Upload evidence showing the issue before and after the
                      resolution. The citizen's original photo will be used as
                      the Before photo when available.
                    </p>

                    {!complaint.image_url && (
                      <div style={{ marginBottom: "12px" }}>
                        <label htmlFor={`proof-before-${complaint.id}`}>
                          Before Photo (Required)
                        </label>
                        <input
                          className="admin-proof-file"
                          id={`proof-before-${complaint.id}`}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={event => {
                            const file = event.target.files?.[0] || null;
                            setProofBeforeFiles(previous => ({
                              ...previous,
                              [complaint.id]: file
                            }));
                            setProofError("");
                          }}
                        />
                      </div>
                    )}

                    {complaint.image_url && (
                      <p>
                        <strong>{t("beforePhoto")}:</strong> Citizen's original
                        complaint photo will be used.
                      </p>
                    )}

                    <div style={{ marginBottom: "12px" }}>
                      <label htmlFor={`proof-after-${complaint.id}`}>
                        After Photo (Required)
                      </label>
                      <input
                        className="admin-proof-file"
                        id={`proof-after-${complaint.id}`}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={event => {
                          const file = event.target.files?.[0] || null;
                          setProofAfterFiles(previous => ({
                            ...previous,
                            [complaint.id]: file
                          }));
                          setProofError("");
                        }}
                      />
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <label htmlFor={`proof-note-${complaint.id}`}>
                        Resolution Note (Minimum 10 characters)
                      </label>
                      <textarea
                        className="admin-proof-textarea"
                        id={`proof-note-${complaint.id}`}
                        rows={3}
                        maxLength={1000}
                        placeholder="Describe the work completed to resolve this issue..."
                        value={proofNotes[complaint.id] || ""}
                        onChange={event => {
                          setProofNotes(previous => ({
                            ...previous,
                            [complaint.id]: event.target.value
                          }));
                          setProofError("");
                        }}
                      />
                    </div>

                    <button
                      type="button"
                      className="primary-button admin-proof-submit"
                      disabled={proofUploadingId === complaint.id}
                      onClick={() => handleResolutionProofUpload(complaint)}
                    >
                      {proofUploadingId === complaint.id
                        ? "Uploading Proof..."
                        : "Upload Resolution Proof"}
                    </button>

                    {proofError && (
                      <p role="alert" style={{ color: "red" }}>
                        {proofError}
                      </p>
                    )}
                  </div>
                )}

                {complaint.after_image_url && (
                  <div style={{ marginTop: "14px" }}>
                    <p>
                      <strong>{t("resolutionProofUploaded")}</strong>
                    </p>
                    <a
                      href={complaint.after_image_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t("viewAfterPhoto")}
                    </a>
                    {complaint.resolution_note && (
                      <p>Resolution note: {complaint.resolution_note}</p>
                    )}
                  </div>
                )}

                {proofSuccess && complaint.after_image_url && (
                  <p role="status" style={{ color: "green" }}>
                    {proofSuccess}
                  </p>
                )}
              </div>
              
              <div className="admin-status-control">
                <label htmlFor={`department-${complaint.id}`}>
                  {t("department")}
                </label>

                <select
                  className="admin-control-select"
                  id={`department-${complaint.id}`}
                  value={
                    departmentSelections[complaint.id] ??
                    complaint.department ??
                    ""
                  }
                  disabled={departmentUpdatingId === complaint.id}
                  onChange={event => {
                    setDepartmentSelections(previous => ({
                      ...previous,
                      [complaint.id]: event.target.value
                    }));
                    setDepartmentError("");
                    setDepartmentMessage("");
                  }}
                >
                  <option value="">{t("selectDepartment")}</option>
                  <option value="Sanitation">Sanitation</option>
                  <option value="Roads & Infrastructure">Roads &amp; Infrastructure</option>
                  <option value="Public Safety">Public Safety</option>
                  <option value="Water Supply">Water Supply</option>
                  <option value="Electricity">Electricity</option>
                  <option value="Other">Other</option>
                </select>

                <button
                  type="button"
                  className="primary-button"
                  disabled={
                    departmentUpdatingId === complaint.id ||
                    !departmentSelections[complaint.id] ||
                    departmentSelections[complaint.id] === complaint.department
                  }
                  onClick={() => handleDepartmentChange(complaint.id)}
                >
                  {departmentUpdatingId === complaint.id
                    ? t("assigning")
                    : t("assignDepartment")}
                </button>

                {complaint.department && (
                  <small>
                    {t("assignedTo")}: <strong>{complaint.department}</strong>
                  </small>
                )}

                {departmentError && (
                  <p role="alert" style={{ color: "red" }}>
                    {departmentError}
                  </p>
                )}

                {departmentMessage && (
                  <p role="status" style={{ color: "green" }}>
                    {departmentMessage}
                  </p>
                )}

                <span
                  className={`status ${complaint.status
                    .toLowerCase()
                    .replaceAll(" ", "-")}`}
                >
                  {t(
                    complaint.status === "Submitted"
                      ? "statusSubmitted"
                      : complaint.status === "In Progress"
                      ? "statusInProgress"
                      : complaint.status === "Resolved"
                      ? "statusResolved"
                      : complaint.status
                  )}
                </span>

                <select
                  className="admin-control-select"
                  value={complaint.status}
                  disabled={updatingId === complaint.id}
                  onChange={event =>
                    handleStatusChange(complaint.id, event.target.value)
                  }
                >
                  <option value="Submitted">{t("statusSubmitted")}</option>
                  <option value="In Progress">{t("statusInProgress")}</option>
                  <option
                    value="Resolved"
                    disabled={!(
                      (complaint.before_image_url || complaint.image_url) &&
                      complaint.after_image_url &&
                      complaint.resolution_note
                    )}
                  >
                    {t("statusResolved")}
                  </option>
                </select>

                {updatingId === complaint.id && (
                  <small>{t("updating")}</small>
                )}
              </div>

            </div>
          ))
        )}
      </div>

      <div className="dashboard-note">
        <AlertCircle size={18} />
        {t("adminDashboardNote")}
      </div>

    </div>
  );
}


// Main Application
function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/report-issue" element={<ReportIssue />} />
        <Route path="/complaints/:complaintId"element={<ComplaintDetails />}/>
      </Routes>
    </>
  );
}

export default App;
