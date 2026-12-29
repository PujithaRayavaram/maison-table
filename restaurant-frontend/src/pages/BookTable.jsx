import { useState } from "react";
import {
  getAvailableTables,
  createReservation,
} from "../services/api";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Users,
  Utensils,
} from "lucide-react";

function BookTable({ onBack, customer }) {
    const [reservationDate, setReservationDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [startPeriod, setStartPeriod] = useState("PM");
    const [endTime, setEndTime] = useState("");
    const [endPeriod, setEndPeriod] = useState("PM");
    const [guestCount, setGuestCount] = useState(2);

    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState("");
    const [availabilityChecked, setAvailabilityChecked] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const resetAvailableTables = () => {
      setTables([]);
      setSelectedTable("");
      setError("");
      setAvailabilityChecked(false);
    };
    const loadAvailableTables = async () => {
      try {
        setLoading(true);
        setError("");
        setSelectedTable("");

    const convertTo24Hour = (time, period) => {
      let [hours, minutes] = time.split(":").map(Number);

      if (period === "AM" && hours === 12) hours = 0;
      if (period === "PM" && hours !== 12) hours += 12;

      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`;
    };

    const availabilityData = {
      reservationDate,
      startTime: convertTo24Hour(startTime, startPeriod),
      endTime: convertTo24Hour(endTime, endPeriod),
      guestCount: Number(guestCount),
    };

    const data = await getAvailableTables(availabilityData);
    setTables(data);
    setAvailabilityChecked(true);

  } catch (err) {
    console.error("Table loading error:", err);
    setTables([]);
    setError(
      err.response?.data?.message ||
      "Unable to load available tables."
    );
  } finally {
    setLoading(false);
  }
};

const handleSubmit = async (e) => {
  e.preventDefault();

  if (!selectedTable) {
    await loadAvailableTables();
    return;
  }

  try {
    setLoading(true);
    setError("");

    const convertTo24Hour = (time, period) => {
      let [hours, minutes] = time.split(":").map(Number);

      if (period === "AM" && hours === 12) hours = 0;
      if (period === "PM" && hours !== 12) hours += 12;

      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`;
    };

    const reservationData = {
      customerId: customer.customerId,
      tableId: Number(selectedTable),
      reservationDate,
      startTime: convertTo24Hour(startTime, startPeriod),
      endTime: convertTo24Hour(endTime, endPeriod),
      guestCount: Number(guestCount),
    };

    await createReservation(reservationData);

    alert("Reservation created successfully!");

    onBack();

  } catch (err) {
    console.error("Reservation error:", err);

    setError(
      err.response?.data?.message ||
      "Unable to create reservation."
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="booking-page">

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

      <main className="booking-content">

        <div className="booking-heading">
          <span className="eyebrow">A TABLE AWAITS YOU</span>
          <h1>Reserve Your <span>Experience.</span></h1>
          <p>
            Choose your preferred date, time and seating
            for a memorable dining experience.
          </p>
        </div>

        <div className="booking-card">

          <h2>Reservation Details</h2>

          <form onSubmit={handleSubmit}>

            <div className="booking-field">
              <label>Reservation Date</label>
              <div className="booking-input">
                <CalendarDays size={19} />
                <input
                  type="date"
                  value={reservationDate}
                  onChange={(e) => {
                setReservationDate(e.target.value);
                resetAvailableTables();
              }}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>
            </div>

            <div className="booking-field">
              <label>Start Time</label>
              <div className="booking-input">
                <Clock size={19} />
                <input
                  type="text"
                  placeholder="hh:mm (e.g. 06:30)"
                  pattern="(0?[1-9]|1[0-2]):[0-5][0-9]"
                  maxLength={5}
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    resetAvailableTables();
                  }}
                  required
                />
                <select
                  value={startPeriod}
                  onChange={(e) => {
                    setStartPeriod(e.target.value);
                    resetAvailableTables();
                  }}
                  required
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>

            <div className="booking-field">
              <label>End Time</label>
              <div className="booking-input">
                <Clock size={19} />
                <input
                  type="text"
                  placeholder="hh:mm (e.g. 07:30)"
                  pattern="(0?[1-9]|1[0-2]):[0-5][0-9]"
                  maxLength={5}
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    resetAvailableTables();
                  }}
                  required
                />
                <select
                  value={endPeriod}
                  onChange={(e) => {
                    setEndPeriod(e.target.value);
                    resetAvailableTables();
                  }}
                  required
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>

            <div className="booking-field">
              <label>Number of Guests</label>
              <div className="booking-input">
                <Users size={19} />
                <input
                  type="number"
                  min="1"
                  max="20"
                  placeholder="Enter number of guests"
                  value={guestCount}
                  onChange={(e) => {
                    setGuestCount(e.target.value);
                    resetAvailableTables();
                  }}
                  required
                />
              </div>
            </div>
            {error && <p className="auth-error">{error}</p>}

            {tables.length > 0 && (
              <div className="booking-field">
                <label>Select Your Table</label>
                <select
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(e.target.value)}
                  required
                >
                  <option value="">Choose a table</option>

                  {tables
                    .filter(
                      (table) =>
                        Number(table.capacity) >= Number(guestCount)
                    )
                    .map((table) => (
                      <option key={table.tableId} value={table.tableId}>
                        Table {table.tableNumber} — Capacity {table.capacity}
                      </option>
                    ))}
                </select>
              </div>
            )}

            {availabilityChecked && tables.length === 0 && !loading && !error && (
              <p className="auth-error">
                Sorry! No tables are available for {guestCount} guests.
              </p>
            )}


            <button
              type="submit"
              className="booking-submit"
              disabled={loading}
            >
              {loading
                ? "Please Wait..."
                : selectedTable
                  ? "Confirm Reservation"
                  : "Show My Table"}
            </button>

          </form>

        </div>

      </main>
    </div>
  );
}

export default BookTable;
