import "../styles/Reservations.css";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Clock, Users, Utensils } from "lucide-react";
import {
  getCustomerReservations,
  cancelReservation,
} from "../services/api";

function MyReservations({ customer, onBack }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const handleCancelReservation = async (reservationId) => {
    const confirmed = window.confirm(
        "Are you sure you want to cancel this reservation?"
    );

    if (!confirmed) return;

    try {
        await cancelReservation(reservationId);

        setReservations((prevReservations) =>
            prevReservations.map((reservation) =>
                reservation.reservationId === reservationId
                    ? { ...reservation, status: "CANCELLED" }
                    : reservation
                )
              );

              alert("Reservation cancelled successfully!");
            } catch (err) {
                console.error("Cancellation error:", err);
                alert(
                    err.response?.data?.message ||
                    "Unable to cancel this reservation."
              );
             }
            };

  useEffect(() => {
    const loadReservations = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getCustomerReservations(
          customer.customerId
        );

        setReservations(data);
      } catch (err) {
        console.error("Reservation loading error:", err);
        setError("Unable to load your reservations.");
      } finally {
        setLoading(false);
      }
    };

    if (customer?.customerId) {
      loadReservations();
    }
  }, [customer]);

    const upcomingReservations = reservations.filter(
        (reservation) => reservation.status === "BOOKED"
    );

    const activeReservations = reservations.filter(
        (reservation) => reservation.status === "ARRIVED"
    );


  return (
    <div className="dashboard-page">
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
          <h1>My <span>Reservations.</span></h1>
          <p>Manage and keep track of your dining experiences.</p>
        </div>

        {loading && <p>Loading your reservations...</p>}

        {error && <p className="auth-error">{error}</p>}

        {!loading && !error && reservations.length === 0 && (
          <div className="dashboard-card">
            <h3>No reservations yet</h3>
            <p>Your bookings will appear here once you reserve a table.</p>
          </div>
        )}

        {!loading && !error && reservations.length > 0 && (
  <div className="reservation-sections">

    {/* Upcoming Reservations */}
    <section className="reservation-section">
      <h2>Upcoming Reservations</h2>

      {upcomingReservations.length === 0 ? (
        <p>No upcoming reservations.</p>
      ) : (
        <div className="dashboard-grid">
          {upcomingReservations.map((reservation) => (
            <ReservationCard
              key={reservation.reservationId}
              reservation={reservation}
              handleCancelReservation={handleCancelReservation}
            />
          ))}
        </div>
      )}
    </section>

    {/* Active Dining */}
    <section className="reservation-section">
      <h2>Active Dining</h2>

      {activeReservations.length === 0 ? (
        <p>No active dining reservations.</p>
      ) : (
        <div className="dashboard-grid">
          {activeReservations.map((reservation) => (
            <ReservationCard
              key={reservation.reservationId}
              reservation={reservation}
              handleCancelReservation={handleCancelReservation}
            />
          ))}
        </div>
      )}
    </section>

    {/* Reservation History */}

  </div>
)}
      </main>

      <footer className="dashboard-footer">
        Good food. Beautiful moments. Memorable experiences.
      </footer>
    </div>
  );
}

function ReservationCard({ reservation, handleCancelReservation }) {
  return (
    <div className="dashboard-card">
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

      {reservation.status === "BOOKED" && (
        <button
          className="dashboard-logout"
          onClick={() => handleCancelReservation(reservation.reservationId)}
        >
          Cancel Reservation
        </button>
      )}
    </div>
  );
}

export default MyReservations;
