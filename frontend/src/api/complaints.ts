import apiClient from './client';

export interface ComplaintSubmission {
  description: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  media_urls?: string[];
}

export interface Complaint {
  complaint_id: string;
  user_id: string;
  category: string;
  description: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  } | null;
  priority_level: string;
  impact_score: number;
  status: string;
  explanation: string;
  created_at: string;
  assigned_at?: string;
  resolved_at?: string;
}

export interface StatusHistory {
  status: string;
  timestamp: string;
}

export interface FeedbackData {
  rating: number;
  comments: string;
}

export const complaintsAPI = {
  submit: async (data: ComplaintSubmission): Promise<Complaint> => {
    const response = await apiClient.post('/complaints', data);
    return response.data;
  },

  getById: async (id: string): Promise<Complaint> => {
    const response = await apiClient.get(`/complaints/${id}`);
    return response.data;
  },

  getHistory: async (id: string): Promise<StatusHistory[]> => {
    const response = await apiClient.get(`/complaints/${id}/history`);
    return response.data;
  },

  getUserComplaints: async (userId: string): Promise<Complaint[]> => {
    const response = await apiClient.get(`/complaints/user/${userId}`);
    // Backend returns { complaints: [...] }, extract the array
    return response.data.complaints || response.data;
  },

  submitFeedback: async (id: string, data: FeedbackData): Promise<void> => {
    await apiClient.post(`/complaints/${id}/feedback`, data);
  },
};
