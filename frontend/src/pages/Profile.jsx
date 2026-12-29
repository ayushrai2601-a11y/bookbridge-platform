import React, { useEffect, useState } from 'react';
import { Camera, Save, Lock } from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

export default function Profile() {
  const { user, updateUserState } = useAuth();
  const { toast } = useNotifications();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    bio: user?.bio || '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        bio: user.bio || '',
      });
    }
  }, [user]);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPass, setSavingPass] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = new FormData();
      Object.entries(profileForm).forEach(([k, v]) => payload.append(k, v));
      if (avatarFile) payload.append('avatar', avatarFile);

      const { data } = await api.put('/auth/profile', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUserState(data.user);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPass(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      toast.success(data.message);
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPass(false);
    }
  };

  const currentAvatar = avatarPreview || resolveMediaUrl(user?.avatar);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-brass-600">Account</p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">Profile Settings</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <form onSubmit={handleProfileSave} className="card-surface space-y-6 p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-5 border-b border-beige-200 pb-6">
            <div className="relative">
              {currentAvatar ? (
                <img
                  src={currentAvatar}
                  alt={user?.name}
                  className="h-20 w-20 rounded-2xl object-cover border border-beige-300"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-navy-900 font-serif text-2xl font-bold text-white">
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <label
                title="Upload profile picture"
                className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-brass-500 text-white shadow hover:bg-brass-600"
              >
                <Camera className="h-4 w-4" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-navy-900">{user?.name}</h2>
              <p className="text-sm text-navy-500">{user?.email}</p>
              <span className="mt-1.5 inline-block rounded-full bg-navy-100 px-3 py-0.5 text-xs font-bold uppercase text-navy-800">
                {user?.role}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Phone Number
              </label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Address / Campus
              </label>
              <input
                type="text"
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
                Reading Bio
              </label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                placeholder="Tell fellow readers what genres you enjoy..."
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingProfile} className="btn-primary">
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>

        <form onSubmit={handlePasswordChange} className="card-surface space-y-4 p-6 sm:p-8 lg:col-span-5 h-fit">
          <div className="flex items-center gap-2 border-b border-beige-200 pb-4">
            <Lock className="h-5 w-5 text-navy-800" />
            <h2 className="font-serif text-xl font-bold text-navy-900">Change Password</h2>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passForm.currentPassword}
              onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passForm.newPassword}
              onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-navy-700">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={passForm.confirmPassword}
              onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
              className="input-field"
            />
          </div>

          <button type="submit" disabled={savingPass} className="btn-secondary w-full">
            {savingPass ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
