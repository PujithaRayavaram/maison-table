
import axios from "axios";

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:8081"}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export const registerCustomer = async (customerData) => {
  const response = await API.post("/customers/register", customerData);
  return response.data;
};

export const loginCustomer = async (loginData) => {
  const response = await API.post("/customers/login", loginData);
  return response.data;
};

export const getAvailableTables = async (availabilityData) => {
  const response = await API.post(
    "/reservations/available-tables",
    availabilityData
  );
  return response.data;
};

export const createReservation = async (reservationData) => {
  const response = await API.post("/reservations", reservationData);
  return response.data;
};

export const getCustomerReservations = async (customerId) => {
  const response = await API.get(`/reservations/customer/${customerId}`);
  return response.data;
};

export const cancelReservation = async (reservationId) => {
  const response = await API.put(`/reservations/${reservationId}/cancel`);
  return response.data;
};

// Cleaner APIs
export const getCleaningReservations = async () => {
  const response = await API.get("/tables/cleaning-reservations");
  return response.data;
};

export const markTableAsCleaned = async (reservationId) => {
  const response = await API.put(`/reservations/${reservationId}/cleaned`);
  return response.data;
};

// Reception Management APIs
export const markReservationAsArrived = async (reservationId) => {
  const response = await API.put(`/reservations/${reservationId}/arrive`);
  return response.data;
};

export const completeReservation = async (reservationId) => {
  const response = await API.put(`/reservations/${reservationId}/complete`);
  return response.data;
};

export default API;
