import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });

export const fetchLeads       = ()                  => axios.get(`${API_URL}/api/leads`, auth());
export const fetchAllLeads    = ()                  => axios.get(`${API_URL}/api/leads/all`, auth());
export const fetchSavedLeads  = ()                  => axios.get(`${API_URL}/api/leads/saved`, auth());
export const saveLead         = (leadID)            => axios.post(`${API_URL}/api/leads/save`, { leadID }, auth());
export const unsaveLead       = (leadID)            => axios.post(`${API_URL}/api/leads/unsave`, { leadID }, auth());
export const swipeLead        = (leadID, direction) => axios.post(`${API_URL}/api/leads/swipe`, { leadID, direction }, auth());
export const updateStatus     = (leadID, status)    => axios.patch(`${API_URL}/api/leads/status`, { leadID, status }, auth());
export const generateProposal = (lead)              => axios.post(`${API_URL}/api/ai/generate`, { lead }, auth());
export const saveProposalText = (leadID, proposal)  => axios.patch(`${API_URL}/api/leads/proposal`, { leadID, proposal }, auth());
export const clearSkipped     = ()                  => axios.post(`${API_URL}/api/leads/skip/clear`, {}, auth());
