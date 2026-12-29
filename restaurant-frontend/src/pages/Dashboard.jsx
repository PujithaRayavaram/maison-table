
import {
  CalendarDays,
  Clock3,
  History,
  LogOut,
  Utensils,
  ArrowRight,
  UserRound,
} from "lucide-react";
import { motion } from "framer-motion";

function Dashboard({
  customer,
  onBookTable,
  onMyReservations,
  onReservationHistory,
  onLogout,
}) {
  return (
    <div className="dashboard-page">
      <nav className="dashboard-navbar">
        <div className="brand">
          <span className="brand-icon">
            <Utensils size={22} />
          </span>
          <span>Maison <b>Table</b></span>
        </div>

        <button className="dashboard-logout" onClick={onLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </nav>

      <main className="dashboard-content">
        <motion.div
          className="dashboard-welcome"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="eyebrow">YOUR PERSONAL SPACE</span>

          <h1>
            Welcome back, <span>{customer?.fullName || "Guest"}</span>.
          </h1>

          <p>
            Your next memorable dining experience starts here.
          </p>
        </motion.div>

        <section className="dashboard-section">
          <h2>Manage your dining experience.</h2>

          <div className="dashboard-grid">
            <motion.div
              className="dashboard-card"
              whileHover={{ y: -5 }}
            >
              <CalendarDays size={30} />
              <h3>Book a Table</h3>
              <p>
                Find your perfect table and reserve your preferred time.
              </p>
              <button onClick={onBookTable}>
                Make a Reservation <ArrowRight size={17} />
              </button>
            </motion.div>

            <motion.div
              className="dashboard-card"
              whileHover={{ y: -5 }}
            >
              <Clock3 size={30} />
              <h3>My Reservations</h3>
              <p>
                View and manage your upcoming restaurant reservations.
              </p>
              <button onClick={onMyReservations}>
                View Reservations <ArrowRight size={17} />
              </button>
            </motion.div>

            <motion.div
              className="dashboard-card"
              whileHover={{ y: -5 }}
            >
              <History size={30} />
              <h3>Reservation History</h3>
              <p>
                Keep track of your previous dining experiences.
              </p>
              <button onClick={onReservationHistory}>
                View History <ArrowRight size={17} />
              </button>
            </motion.div>
          </div>
        </section>

        <section className="dashboard-profile">
          <div className="profile-icon">
            <UserRound size={24} />
          </div>

          <div>
            <h3>Your Account</h3>
            <p>{customer?.email}</p>
            <p>{customer?.phone}</p>
          </div>
        </section>
      </main>

      <footer className="dashboard-footer">
        Good food. Beautiful moments. Memorable experiences.
      </footer>
    </div>
  );
}

export default Dashboard;
