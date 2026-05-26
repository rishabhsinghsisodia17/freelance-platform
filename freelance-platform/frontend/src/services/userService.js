import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export const fetchProfile = () =>
  axios.get(`${API_URL}/api/users/profile`, getAuthHeader());

export const updateProfile = (data) =>
  axios.put(`${API_URL}/api/users/profile`, data, getAuthHeader());

export const fetchAllSkills = () =>
  axios.get(`${API_URL}/api/users/skills/all`, getAuthHeader());

export const updateSkills = (skillIDs) =>
  axios.post(`${API_URL}/api/users/skills`, { skillIDs }, getAuthHeader());
