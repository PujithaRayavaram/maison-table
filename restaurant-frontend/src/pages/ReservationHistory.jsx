import "../styles/Reservations.css";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Users,
  Utensils,
} from "lucide-react";
import { getCustomerReservations } from "../services/api";

function ReservationHistory({ customer, onBack }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getCustomerReservations(
          customer.customerId
        );

        const history = data.filter((reservation) =>
          ["COMPLETED", "CANCELLED", "EXPIRED"].includes(
            reservation.status
          )
        );

        setReservations(history);
      } catch (err) {
        console.error("History loading error:", err);
        setError("Unable to load your reservation history.");
      } finally {
        setLoading(false);
      }
    };

    if (customer?.customerId) {
      loadHistory();
    }
  }, [customer]);

  return (
    <div className="dashboard-page reservation-history-page">
      <nav className="dashboard-navbar">
        <div className="brand">
          <span className="brand-icon">
            <Utensils size={22} />
          </span>
          <span>Maison <b>Table</b></span>
        </div>

        <button className="dashboard-logout" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>
      </nav>

      <main className="dashboard-content">
        <div className="dashboard-welcome">
          <span className="eyebrow">YOUR DINING JOURNEY</span>
          <h1>Reservation <span>History.</span></h1>
          <p>Look back at your previous dining experiences.</p>
        </div>

        {loading && <p>Loading your reservation history...</p>}

        {error && <p className="auth-error">{error}</p>}

        {!loading && !error && reservations.length === 0 && (
          <div className="dashboard-card">
            <h3>No reservation history yet</h3>
            <p>Your completed and past reservations will appear here.</p>
          </div>
        )}

        {!loading && !error && reservations.length > 0 && (
          <div className="dashboard-grid">
            {reservations.map((reservation) => (
              <div
                className="dashboard-card"
                key={reservation.reservationId}
              >
                <CalendarDays size={28} />

                <h3>Reservation #{reservation.reservationId}</h3>

                <p>
                  <CalendarDays size={15} />
                  {reservation.reservationDate}
                </p>

                <p>
                  <Clock size={15} />
                  {reservation.startTime.slice(0, 5)} - {reservation.endTime.slice(0, 5)}
                </p>

                <p>
                  <Utensils size={15} />
                  Table {reservation.restaurantTable.tableNumber}
                </p>

                <p>
                  <Users size={15} />
                  {reservation.guestCount} Guests
                </p>

                <p className="reservation-status-row">
                  Status:
                  <span className={`status-badge ${reservation.status.toLowerCase()}`}>
                    {reservation.status}
                  </span>
                </p>

                <p>Overstay Fee: ₹{reservation.overstayFee}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="dashboard-footer">
        Good food. Beautiful moments. Memorable experiences.
      </footer>
    </div>
  );
}

export default ReservationHistory;
