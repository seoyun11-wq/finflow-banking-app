import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { User, Mail, Phone, MapPin, Loader } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function ProfilePage() {
  const { user, updateProfile, isLoading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    zipCode: user?.zipCode || '',
    country: user?.country || '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        zipCode: user.zipCode || '',
        country: user.country || '',
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await updateProfile(formData);
      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <motion.div
        className="max-w-2xl mx-auto space-y-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={isEditing ? 'btn-secondary' : 'btn-primary'}
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {/* Profile Header */}
        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center gap-6 mb-6">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {user?.firstName.charAt(0)}{user?.lastName.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-gray-600">{user?.email}</p>
            </div>
          </div>
        </motion.div>

        {/* Profile Information */}
        <motion.div className="card space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* First Name */}
            <div>
              <label className="label-text">First Name</label>
              {isEditing ? (
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="input-field"
                />
              ) : (
                <div className="flex items-center gap-2 text-gray-900 font-medium">
                  <User size={18} className="text-gray-400" />
                  {formData.firstName}
                </div>
              )}
            </div>

            {/* Last Name */}
            <div>
              <label className="label-text">Last Name</label>
              {isEditing ? (
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="input-field"
                />
              ) : (
                <div className="flex items-center gap-2 text-gray-900 font-medium">
                  <User size={18} className="text-gray-400" />
                  {formData.lastName}
                </div>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="label-text">Email</label>
              <div className="flex items-center gap-2 text-gray-900 font-medium">
                <Mail size={18} className="text-gray-400" />
                {user?.email}
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="label-text">Phone</label>
              {isEditing ? (
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="input-field"
                />
              ) : (
                <div className="flex items-center gap-2 text-gray-900 font-medium">
                  <Phone size={18} className="text-gray-400" />
                  {formData.phone || 'Not provided'}
                </div>
              )}
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label className="label-text">Address</label>
              {isEditing ? (
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="input-field"
                />
              ) : (
                <div className="flex items-center gap-2 text-gray-900 font-medium">
                  <MapPin size={18} className="text-gray-400" />
                  {formData.address || 'Not provided'}
                </div>
              )}
            </div>

            {/* City */}
            <div>
              <label className="label-text">City</label>
              {isEditing ? (
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="input-field"
                />
              ) : (
                <div className="text-gray-900 font-medium">{formData.city || 'Not provided'}</div>
              )}
            </div>

            {/* State */}
            <div>
              <label className="label-text">State</label>
              {isEditing ? (
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="input-field"
                />
              ) : (
                <div className="text-gray-900 font-medium">{formData.state || 'Not provided'}</div>
              )}
            </div>

            {/* Zip Code */}
            <div>
              <label className="label-text">Zip Code</label>
              {isEditing ? (
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  className="input-field"
                />
              ) : (
                <div className="text-gray-900 font-medium">{formData.zipCode || 'Not provided'}</div>
              )}
            </div>

            {/* Country */}
            <div>
              <label className="label-text">Country</label>
              {isEditing ? (
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="input-field"
                />
              ) : (
                <div className="text-gray-900 font-medium">{formData.country || 'Not provided'}</div>
              )}
            </div>
          </div>

          {isEditing && (
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          )}
        </motion.div>
      </motion.div>
    </Layout>
  );
}
