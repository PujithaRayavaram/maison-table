
import { useEffect, useState } from "react";
import {
  LogOut,
  RefreshCw,
  Users,
  Utensils,
  CalendarDays,
  LayoutDashboard,
  Armchair,
  CheckCircle2,
  Clock3,
  Activity,
} from "lucide-react";
import {
  markReservationAsArrived,
  completeReservation,
} from "../services/api";
import API from "../services/api";

function OwnerDashboard({ customer, onLogout }) {
  const [customers, setCustomers] = useState([]);
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  async function fetchDashboardData() {
    setLoading(true);
    setError("");

    try {
      const [customerResponse, tableResponse, reservationResponse] =
        await Promise.all([
          API.get("/customers"),
          API.get("/tables"),
          API.get("/reservations"),
        ]);

      setCustomers(customerResponse.data);
      setTables(tableResponse.data);
      setReservations(reservationResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load owner dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleReceptionAction(reservationId, action) {
    setActionLoadingId(reservationId);
    setError("");

    try {
      if (action === "arrive") {
        await markReservationAsArrived(reservationId);
      } else if (action === "complete") {
        await completeReservation(reservationId);
      }

      await fetchDashboardData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update reservation. Please try again."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  useEffect(() => {
    let ignore = false;

    async function loadDashboardData() {
      try {
        const [customerResponse, tableResponse, reservationResponse] =
          await Promise.all([
            API.get("/customers"),
            API.get("/tables"),
            API.get("/reservations"),
          ]);

        if (!ignore) {
          setCustomers(customerResponse.data);
          setTables(tableResponse.data);
          setReservations(reservationResponse.data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load owner dashboard data."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      ignore = true;
    };
  }, []);

  const availableTables = tables.filter(
    (table) => table.status === "AVAILABLE"
  ).length;

  const occupiedTables = tables.filter(
    (table) => table.status === "OCCUPIED"
  ).length;

  const bookedTables = tables.filter(
    (table) => table.status === "BOOKED"
  ).length;

  const cleaningTables = tables.filter(
    (table) => table.status === "CLEANING"
  ).length;

  const getStatusClass = (status) =>
    (status || "unknown").toLowerCase();

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (time) => {
    if (!time) return "—";

    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="owner-layout">
      <aside className="owner-sidebar">
        <div className="owner-brand">
          <span className="owner-brand-icon">
            <Utensils size={23} />
          </span>
          <span>
            Maison <b>Table</b>
          </span>
        </div>

        <div className="owner-sidebar-label">MANAGEMENT</div>

        <a href="#owner-overview" className="owner-nav-link active">
          <LayoutDashboard size={19} />
          Dashboard
        </a>

        <a href="#owner-tables" className="owner-nav-link">
          <Armchair size={19} />
          Restaurant Tables
        </a>

        <a href="#owner-reservations" className="owner-nav-link">
          <CalendarDays size={19} />
          Reservations
        </a>

        <div className="owner-sidebar-footer">
          <div className="owner-profile">
            <div className="owner-avatar">
              {customer?.fullName?.charAt(0)?.toUpperCase() || "O"}
            </div>
            <div>
              <strong>{customer?.fullName || "Restaurant Owner"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="owner-logout" onClick={onLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="owner-main">
        <header className="owner-topbar">
          <div>
            <span className="owner-topbar-label">MAISON TABLE / OVERVIEW</span>
            <h2>Restaurant Overview</h2>
          </div>

          <button
            className="owner-refresh"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <RefreshCw size={17} className={loading ? "owner-spinning" : ""} />
            Refresh Data
          </button>
        </header>

        <section className="owner-welcome" id="owner-overview">
          <div>
            <span className="owner-eyebrow">OWNER DASHBOARD</span>
            <h1>Welcome back, {customer?.fullName?.split(" ")[0] || "Owner"}.</h1>
            <p>
              Here's what's happening at your restaurant today.
            </p>
          </div>

          <div className="owner-welcome-icon">
            <Utensils size={48} />
          </div>
        </section>

        {error && <div className="owner-error">{error}</div>}

        {loading ? (
          <div className="owner-loading">
            <RefreshCw size={25} className="owner-spinning" />
            <p>Loading restaurant information...</p>
          </div>
        ) : (
          <>
            <section className="owner-stats">
              <div className="owner-stat-card">
                <div className="owner-stat-top">
                  <span>Total Customers</span>
                  <div className="owner-stat-icon peach">
                    <Users size={21} />
                  </div>
                </div>
                <h2>{customers.length}</h2>
                <p>Registered customers</p>
              </div>

              <div className="owner-stat-card">
                <div className="owner-stat-top">
                  <span>Total Reservations</span>
                  <div className="owner-stat-icon lavender">
                    <CalendarDays size={21} />
                  </div>
                </div>
                <h2>{reservations.length}</h2>
                <p>All reservation records</p>
              </div>

              <div className="owner-stat-card">
                <div className="owner-stat-top">
                  <span>Available Tables</span>
                  <div className="owner-stat-icon green">
                    <CheckCircle2 size={21} />
                  </div>
                </div>
                <h2>{availableTables}</h2>
                <p>Ready for customers</p>
              </div>

              <div className="owner-stat-card">
                <div className="owner-stat-top">
                  <span>Occupied Tables</span>
                  <div className="owner-stat-icon blue">
                    <Activity size={21} />
                  </div>
                </div>
                <h2>{occupiedTables}</h2>
                <p>Currently in use</p>
              </div>
            </section>

            <section className="owner-section" id="owner-tables">
              <div className="owner-section-heading">
                <div>
                  <span className="owner-eyebrow">RESTAURANT STATUS</span>
                  <h2>Table Overview</h2>
                  <p>Monitor the status of every restaurant table.</p>
                </div>
                <span className="owner-total-count">
                  {tables.length} Tables
                </span>
              </div>

              <div className="owner-table-summary">
                <div>
                  <span className="owner-dot available-dot"></span>
                  Available <strong>{availableTables}</strong>
                </div>
                <div>
                  <span className="owner-dot booked-dot"></span>
                  Booked <strong>{bookedTables}</strong>
                </div>
                <div>
                  <span className="owner-dot occupied-dot"></span>
                  Occupied <strong>{occupiedTables}</strong>
                </div>
                <div>
                  <span className="owner-dot cleaning-dot"></span>
                  Cleaning <strong>{cleaningTables}</strong>
                </div>
              </div>

              <div className="owner-table-grid">
                {tables.map((table) => (
                  <div className="owner-table-card" key={table.tableId}>
                    <div className="owner-table-card-top">
                      <div className="owner-table-icon">
                        <Utensils size={21} />
                      </div>
                      <span className={`owner-status ${getStatusClass(table.status)}`}>
                        {table.status}
                      </span>
                    </div>

                    <h3>Table {table.tableNumber}</h3>
                    <p>
                      <Users size={15} />
                      Seats {table.capacity} guests
                    </p>
                  </div>
                ))}
              </div>

              {tables.length === 0 && (
                <p className="owner-empty">No restaurant tables found.</p>
              )}
            </section>

            <section className="owner-section" id="owner-reservations">
              <div className="owner-section-heading">
                <div>
                  <span className="owner-eyebrow">BOOKING ACTIVITY</span>
                  <h2>Recent Reservations</h2>
                  <p>Keep track of your restaurant bookings.</p>
                </div>
                <span className="owner-total-count">
                  {reservations.length} Records
                </span>
              </div>

              <div className="owner-reservation-container">
                {reservations.length === 0 ? (
                  <p className="owner-empty">No reservations found.</p>
                ) : (
                  <div className="owner-table-scroll">
                    <table className="owner-reservation-table">
                      <thead>
                        <tr>
                          <th>Reservation</th>
                          <th>Customer</th>
                          <th>Table</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {[...reservations]
                          .reverse()
                          .map((reservation) => (
                            <tr key={reservation.reservationId}>
                              <td>
                                <strong>
                                  #{reservation.reservationId}
                                </strong>
                              </td>
                              <td>
                                {reservation.customer?.fullName || "Customer"}
                              </td>
                              <td>
                                {reservation.restaurantTable?.tableNumber
                                  ? `Table ${reservation.restaurantTable.tableNumber}`
                                  : "—"}
                              </td>
                              <td>
                                {formatDate(reservation.reservationDate)}
                              </td>
                              <td>
                                <span className="owner-time">
                                  <Clock3 size={14} />
                                  {formatTime(reservation.startTime)}
                                </span>
                              </td>
                              <td>
                                <span
                                  className={`owner-status ${getStatusClass(reservation.status)}`}
                                >
                                  {reservation.status}
                                </span>
                              </td>
                              <td>
                                {reservation.status === "BOOKED" && (
                                  <button
                                    className="owner-refresh owner-reception-action"
                                    onClick={() =>
                                      handleReceptionAction(
                                        reservation.reservationId,
                                        "arrive"
                                      )
                                    }
                                    disabled={
                                      actionLoadingId === reservation.reservationId
                                    }
                                  >
                                    {actionLoadingId === reservation.reservationId
                                      ? "Updating..."
                                      : "Mark as Arrived"}
                                  </button>
                                )}

                                {reservation.status === "ARRIVED" && (
                                  <button
                                    className="owner-refresh owner-reception-action"
                                    onClick={() =>
                                      handleReceptionAction(
                                        reservation.reservationId,
                                        "complete"
                                      )
                                    }
                                    disabled={
                                      actionLoadingId === reservation.reservationId
                                    }
                                  >
                                    {actionLoadingId === reservation.reservationId
                                      ? "Updating..."
                                      : "Complete Dining"}
                                  </button>
                                )}

                                {reservation.status !== "BOOKED" &&
                                  reservation.status !== "ARRIVED" && "—"}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        <footer className="owner-footer">
          <span>Maison Table</span>
          <p>Restaurant Management System</p>
        </footer>
      </main>
    </div>
  );
}

export default OwnerDashboard;
