import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintsAPI } from '../api/complaints';
import Navigation from '../components/Navigation';
import './SubmitComplaint.css';

const SubmitComplaint: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    description: '',
    address: '',
    latitude: 0,
    longitude: 0,
  });
  const [files, setFiles] = useState<FileList | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(e.target.files);
  };

  const getCurrentLocation = () => {
    setLocationLoading(true);
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Use reverse geocoding to get address (using OpenStreetMap Nominatim API)
        // In production, you can use: https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}
        const address = `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`;
        
        setFormData({
          ...formData,
          latitude,
          longitude,
          address,
        });
        setLocationLoading(false);
      },
      (error) => {
        setError('Unable to retrieve your location. Please enter address manually.');
        setLocationLoading(false);
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.description.trim()) {
      setError('Please provide a description of your complaint');
      return;
    }

    if (!formData.address || (formData.latitude === 0 && formData.longitude === 0)) {
      setError('Please provide a location for your complaint');
      return;
    }

    setLoading(true);

    try {
      // In production, upload files to storage and get URLs
      const mediaUrls: string[] = [];
      
      const complaint = await complaintsAPI.submit({
        description: formData.description,
        location: {
          latitude: formData.latitude,
          longitude: formData.longitude,
          address: formData.address,
        },
        media_urls: mediaUrls,
      });

      setSuccess(`Complaint submitted successfully! ID: ${complaint.complaint_id}`);
      
      // Navigate to complaint details after 2 seconds
      setTimeout(() => {
        navigate(`/complaint/${complaint.complaint_id}`);
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit complaint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navigation />
      <div className="container">
        <div className="submit-complaint-page">
          <h1>Submit a Complaint</h1>
          <p className="page-subtitle">Describe your issue and we'll prioritize it for resolution</p>

          <div className="card">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="description">Complaint Description *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your complaint in detail..."
                  rows={6}
                  disabled={loading}
                  required
                />
                <small>Be specific about the issue, location details, and any safety concerns</small>
              </div>

              <div className="form-group">
                <label>Location *</label>
                <div className="location-group">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={getCurrentLocation}
                    disabled={loading || locationLoading}
                  >
                    {locationLoading ? 'Getting Location...' : '📍 Use Current Location'}
                  </button>
                  <span className="location-or">OR</span>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter address manually"
                    disabled={loading}
                  />
                </div>
                {formData.latitude !== 0 && formData.longitude !== 0 && (
                  <small className="location-info">
                    Coordinates: {formData.latitude.toFixed(6)}, {formData.longitude.toFixed(6)}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="files">Attachments (Optional)</label>
                <input
                  type="file"
                  id="files"
                  onChange={handleFileChange}
                  multiple
                  accept="image/*,video/*"
                  disabled={loading}
                />
                <small>Upload images or videos to support your complaint</small>
              </div>

              {error && <div className="error">{error}</div>}
              {success && <div className="success">{success}</div>}

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/dashboard')}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit Complaint'}
                </button>
              </div>
            </form>
          </div>

          <div className="info-card">
            <h3>What happens next?</h3>
            <ol>
              <li>Your complaint will be analyzed using AI to determine priority</li>
              <li>It will be automatically routed to the appropriate department</li>
              <li>An officer will be assigned based on location and workload</li>
              <li>You'll receive notifications about status updates</li>
              <li>Track your complaint progress in real-time</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitComplaint;
