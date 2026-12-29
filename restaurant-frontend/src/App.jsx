
import { useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import BookTable from "./pages/BookTable";
import MyReservations from "./pages/MyReservations";
import ReservationHistory from "./pages/ReservationHistory";
import CleanerDashboard from "./pages/CleanerDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";

import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Menu,
  Utensils,
} from "lucide-react";

import "./App.css";

function App() {
  const [page, setPage] = useState(() => {
    const role = localStorage.getItem("role");

    if (role === "CUSTOMER") return "dashboard";
    if (role === "CLEANER") return "cleanerDashboard";
    if (role === "OWNER") return "ownerDashboard";

    return "home";
  });

  const [customer, setCustomer] = useState(() => {
    const savedCustomer = localStorage.getItem("customer");

    return savedCustomer ? JSON.parse(savedCustomer) : null;
  });

  const [menuOpen, setMenuOpen] = useState(false);

  function handleLoginSuccess(customerData) {
    setCustomer(customerData);
    localStorage.setItem("customer", JSON.stringify(customerData));

    if (customerData.role === "CUSTOMER") {
      setPage("dashboard");
    } else if (customerData.role === "CLEANER") {
      setPage("cleanerDashboard");
    } else if (customerData.role === "OWNER") {
      setPage("ownerDashboard");
    } else {
      handleLogout();
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("customerId");
    localStorage.removeItem("customer");

    setCustomer(null);
    setPage("home");
  }

  // Login page
  if (page === "login") {
    return (
      <Login
        onHome={() => setPage("home")}
        onRegister={() => setPage("register")}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // Registration page
  if (page === "register") {
    return (
      <Register
        onHome={() => setPage("home")}
        onLogin={() => setPage("login")}
      />
    );
  }

  // Customer Dashboard
  if (page === "dashboard" && customer?.role === "CUSTOMER") {
    return (
      <Dashboard
        customer={customer}
        onBookTable={() => setPage("bookTable")}
        onMyReservations={() => setPage("myReservations")}
        onReservationHistory={() => setPage("reservationHistory")}
        onLogout={handleLogout}
      />
    );
  }

  if (page === "cleanerDashboard" && customer?.role === "CLEANER") {
  return (
    <CleanerDashboard
      customer={customer}
      onLogout={handleLogout}
    />
  );
}



  // Cleaner Dashboard - coming next
  if (page === "cleanerDashboard") {
    return (
      <div className="dashboard-page">
        <nav className="dashboard-navbar">
          <div className="brand">
            <span className="brand-icon">
              <Utensils size={22} />
            </span>
            <span>Maison <b>Table</b></span>
          </div>

          <button className="dashboard-logout" onClick={handleLogout}>
            Logout
          </button>
        </nav>

        <main className="dashboard-content">
          <div className="dashboard-welcome">
            <span className="eyebrow">CLEANER PORTAL</span>
            <h1>Welcome, <span>{customer?.fullName}</span>.</h1>
            <p>Your cleaning workspace will appear here.</p>
          </div>
        </main>
      </div>
    );
  }

  // Owner Dashboard - coming next
  if (page === "ownerDashboard" && customer?.role === "OWNER") {
    return (
      <OwnerDashboard
        customer={customer}
        onLogout={handleLogout}
      />
    );
  }

  // Customer booking
  if (page === "bookTable" && customer?.role === "CUSTOMER") {
    return (
      <BookTable
        customer={customer}
        onBack={() => setPage("dashboard")}
      />
    );
  }

  // Customer reservations
  if (page === "myReservations" && customer?.role === "CUSTOMER") {
    return (
      <MyReservations
        customer={customer}
        onBack={() => setPage("dashboard")}
      />
    );
  }

  // Customer reservation history
  if (page === "reservationHistory" && customer?.role === "CUSTOMER") {
    return (
      <ReservationHistory
        customer={customer}
        onBack={() => setPage("dashboard")}
      />
    );
  }

  // Home page
  return (
    <div className="app">
      <nav className="navbar">
        <a href="/" className="brand">
          <span className="brand-icon">
            <Utensils size={22} />
          </span>
          <span>Maison <b>Table</b></span>
        </a>

        <div className={`nav-links ${menuOpen ? "active" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#experience" onClick={() => setMenuOpen(false)}>Experience</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </div>

        <button
          className="nav-book-btn"
          onClick={() => setPage("login")}
        >
          Reserve a Table <ArrowRight size={16} />
        </button>

        <button
          className="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Menu size={25} />
        </button>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <motion.span
              className="eyebrow"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              ✦ AN EXTRAORDINARY DINING EXPERIENCE
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              Every table has
              <br />
              a <span>story.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              Discover exceptional dining, meaningful moments,
              and unforgettable experiences. Your perfect table
              is just a reservation away.
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              <button
                className="primary-btn"
                onClick={() => setPage("login")}
              >
                Reserve Your Table <ArrowRight size={18} />
              </button>

              <a href="#experience" className="explore-link">
                Explore experience
              </a>
            </motion.div>

            <div className="hero-details">
              <div>
                <MapPin size={18} />
                <span>Exceptional locations</span>
              </div>
              <div>
                <Clock3 size={18} />
                <span>Seamless reservations</span>
              </div>
            </div>
          </div>

          <motion.div
            className="hero-image"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
          >
            <div className="image-overlay">
              <span>THE ART OF DINING</span>
              <h3>Moments worth<br />savouring.</h3>
            </div>
          </motion.div>
        </section>

        <section className="about" id="about">
          <span className="eyebrow">ABOUT MAISON TABLE</span>
          <h2>Our Story</h2>
          <p>
            Maison Table makes restaurant reservations simple.
            Book a table, manage your reservations, and keep
            track of your dining history in one place.
          </p>
        </section>

        <section className="experience" id="experience">
          <span className="eyebrow">THE MAISON EXPERIENCE</span>
          <h2>More than just a meal.</h2>
          <p>
            A thoughtfully designed dining experience,
            from the moment you reserve your table.
          </p>

          <div className="experience-grid">
            <div className="experience-card">
              <CalendarDays size={28} />
              <h3>Effortless Booking</h3>
              <p>Reserve your preferred table in just a few simple steps.</p>
            </div>

            <div className="experience-card">
              <Utensils size={28} />
              <h3>Perfectly Prepared</h3>
              <p>Every detail is considered to make your visit special.</p>
            </div>

            <div className="experience-card">
              <Clock3 size={28} />
              <h3>Your Time Matters</h3>
              <p>Enjoy a seamless dining experience with organized reservations.</p>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact">
        <div className="brand footer-brand">
          <Utensils size={20} />
          <span>Maison <b>Table</b></span>
        </div>
        <p>Good food. Beautiful moments. Memorable experiences.</p>
        <span>© 2026 Maison Table. All rights reserved.</span>
      </footer>
    </div>
  );
}

export default App;
