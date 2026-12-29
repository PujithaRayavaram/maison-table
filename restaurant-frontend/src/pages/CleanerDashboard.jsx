
import { useEffect, useState } from "react";
import {
  LogOut,
  RefreshCw,
  CheckCircle,
  Clock,
  Utensils,
  AlertCircle,
} from "lucide-react";

import {
  getCleaningReservations,
  markTableAsCleaned,
} from "../services/api";

function CleanerDashboard({ customer, onLogout }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cleaningId, setCleaningId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function fetchCleaningReservations() {
    setLoading(true);
    setError("");

    try {
      const data = await getCleaningReservations();
      setReservations(data);
    } catch (err) {
      console.error("Cleaning reservations error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load cleaning reservations."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    async function loadReservations() {
        setLoading(true);
        setError("");

        try {
        const data = await getCleaningReservations();

        if (!ignore) {
            setReservations(data);
        }
        } catch (err) {
        if (!ignore) {
            setError(
            err.response?.data?.message ||
            "Unable to load cleaning reservations."
            );
        }
        } finally {
        if (!ignore) {
            setLoading(false);
        }
        }
    }

    loadReservations();

    return () => {
        ignore = true;
    };
    }, []);

  async function handleMarkAsCleaned(reservationId) {
    setCleaningId(reservationId);
    setError("");
    setSuccess("");

    try {
      await markTableAsCleaned(reservationId);

      setSuccess(
        `Reservation #${reservationId} marked as cleaned successfully!`
      );

      await fetchCleaningReservations();
    } catch (err) {
      console.error("Mark as cleaned error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to mark this table as cleaned."
      );
    } finally {
      setCleaningId(null);
    }
  }

  function formatDate(date) {
    if (!date) return "N/A";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }

  function formatTime(time) {
    if (!time) return "N/A";

    const [hours, minutes] = time.split(":");

    return new Date(
      2000,
      0,
      1,
      Number(hours),
      Number(minutes)
    ).toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  return (
    <div className="dashboard-page">

      <nav className="dashboard-navbar">
        <div className="brand">
          <span className="brand-icon">
            <Utensils size={22} />
          </span>
          <span>
            Maison <b>Table</b>
          </span>
        </div>

        <button
          className="logout-btn"
          onClick={onLogout}
        >
          <LogOut size={17} />
          Logout
        </button>
      </nav>

      <main className="dashboard-content">

        <div className="dashboard-welcome">
          <div>
            <span className="eyebrow">CLEANER PANEL</span>
            <h1>Cleaning Dashboard</h1>
            <p>
              Welcome, {customer?.fullName || "Cleaner"}!
              Manage tables waiting for cleaning.
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={fetchCleaningReservations}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {success && (
          <div className="auth-success">
            <CheckCircle size={17} />
            {success}
          </div>
        )}

        <section>
          <h2>Tables Awaiting Cleaning</h2>

          {loading ? (
            <p>Loading cleaning reservations...</p>
          ) : reservations.length === 0 ? (
            <div className="dashboard-card">
              <CheckCircle size={30} />
              <h3>All tables are clean!</h3>
              <p>
                There are currently no tables waiting for cleaning.
              </p>
            </div>
          ) : (
            <div className="dashboard-grid">

              {reservations.map((reservation) => {
                const table = reservation.restaurantTable;

                return (
                  <div
                    className="dashboard-card"
                    key={reservation.reservationId}
                  >
                    <div className="reservation-card-header">
                      <h3>
                        Table {table?.tableNumber ?? table?.tableId ?? "N/A"}
                      </h3>

                      <span className="status-badge cleaning">
                        CLEANING
                      </span>
                    </div>

                    <p>
                      <b>Reservation ID:</b>{" "}
                      #{reservation.reservationId}
                    </p>

                    <p>
                      <b>Customer:</b>{" "}
                      {reservation.customer?.fullName || "N/A"}
                    </p>

                    <p>
                      <b>Date:</b>{" "}
                      {formatDate(reservation.reservationDate)}
                    </p>

                    <p>
                      <b>Time:</b>{" "}
                      {formatTime(reservation.startTime)} –{" "}
                      {formatTime(reservation.endTime)}
                    </p>

                    <p>
                      <b>Guests:</b>{" "}
                      {reservation.guestCount}
                    </p>

                    <p>
                      <Clock size={15} />
                      <b>Actual departure:</b>{" "}
                      {reservation.actualDepartureTime
                        ? new Date(
                            reservation.actualDepartureTime
                          ).toLocaleString("en-IN")
                        : "Not recorded"}
                    </p>

                    <button
                      className="primary-btn"
                      onClick={() =>
                        handleMarkAsCleaned(
                          reservation.reservationId
                        )
                      }
                      disabled={cleaningId !== null}
                    >
                      {cleaningId === reservation.reservationId
                        ? "Updating..."
                        : "Mark as Cleaned"}

                      {cleaningId === reservation.reservationId
                        ? null
                        : <CheckCircle size={17} />}
                    </button>
                  </div>
                );
              })}

            </div>
          )}
        </section>

      </main>

      <footer className="dashboard-footer">
        <p>© 2026 Maison Table. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default CleanerDashboard;
