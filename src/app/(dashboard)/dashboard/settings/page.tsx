'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/firebase/auth-context';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import { 
  User, 
  Mail, 
  Lock, 
  Bell, 
  Palette, 
  Globe, 
  Shield,
  Save,
  Eye,
  EyeOff
} from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Profile Settings
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: user?.email || 'teacher@edupilot.ai',
    school: 'Demo High School',
    department: 'Mathematics',
  });

  // Notification Settings
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    studentAlerts: true,
    weeklyReports: true,
    assessmentReminders: false,
  });

  // Appearance Settings
  const [appearance, setAppearance] = useState({
    theme: 'dark',
    language: 'en',
    dateFormat: 'MM/DD/YYYY',
  });

  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  const handleSaveProfile = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-primary-bg p-6 md:p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h1 className="text-4xl font-bold gradient-text">Settings</h1>
          <p className="text-text-secondary">
            Manage your account preferences and configurations
          </p>
        </motion.div>

        {/* Profile Settings */}
        <GlassCard glow="purple">
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="p-2 rounded-lg bg-accent-purple/20">
                <User className="h-6 w-6 text-accent-purple" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-text-primary">Profile Information</h2>
                <p className="text-sm text-text-secondary">Update your personal details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary">Full Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-secondary-bg border border-white/10 text-text-primary focus:border-accent-purple focus:outline-none focus:ring-2 focus:ring-accent-purple/20 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary">Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-secondary-bg border border-white/10 text-text-primary focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/20 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary">School/Institution</label>
                <input
                  type="text"
                  value={profile.school}
                  onChange={(e) => setProfile({ ...profile, school: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-secondary-bg border border-white/10 text-text-primary focus:border-accent-cyan focus:outline-none focus:ring-2 focus:ring-accent-cyan/20 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary">Department</label>
                <input
                  type="text"
                  value={profile.department}
                  onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-secondary-bg border border-white/10 text-text-primary focus:border-accent-purple focus:outline-none focus:ring-2 focus:ring-accent-purple/20 transition-all"
                />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Notification Settings */}
        <GlassCard glow="blue">
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="p-2 rounded-lg bg-accent-blue/20">
                <Bell className="h-6 w-6 text-accent-blue" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-text-primary">Notifications</h2>
                <p className="text-sm text-text-secondary">Manage how you receive updates</p>
              </div>
            </div>

            <div className="space-y-4">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-4 rounded-xl bg-secondary-bg/50 border border-white/5">
                  <div>
                    <h3 className="font-medium text-text-primary capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </h3>
                    <p className="text-sm text-text-secondary mt-1">
                      {key === 'emailNotifications' && 'Receive updates via email'}
                      {key === 'studentAlerts' && 'Get notified about student performance'}
                      {key === 'weeklyReports' && 'Weekly summary of your classes'}
                      {key === 'assessmentReminders' && 'Reminders for upcoming assessments'}
                    </p>
                  </div>
                  <button
                    onClick={() => setNotifications({ ...notifications, [key]: !value })}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                      value ? 'bg-accent-purple' : 'bg-secondary-bg border border-white/20'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                        value ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Appearance Settings */}
        <GlassCard glow="cyan">
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="p-2 rounded-lg bg-accent-cyan/20">
                <Palette className="h-6 w-6 text-accent-cyan" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-text-primary">Appearance</h2>
                <p className="text-sm text-text-secondary">Customize your interface</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary">Theme</label>
                <select
                  value={appearance.theme}
                  onChange={(e) => setAppearance({ ...appearance, theme: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-secondary-bg border border-white/10 text-text-primary focus:border-accent-cyan focus:outline-none focus:ring-2 focus:ring-accent-cyan/20 transition-all"
                >
                  <option value="dark">Dark Mode</option>
                  <option value="light">Light Mode</option>
                  <option value="auto">Auto</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary">Language</label>
                <select
                  value={appearance.language}
                  onChange={(e) => setAppearance({ ...appearance, language: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-secondary-bg border border-white/10 text-text-primary focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/20 transition-all"
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                  <option value="de">Deutsch</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary">Date Format</label>
                <select
                  value={appearance.dateFormat}
                  onChange={(e) => setAppearance({ ...appearance, dateFormat: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-secondary-bg border border-white/10 text-text-primary focus:border-accent-purple focus:outline-none focus:ring-2 focus:ring-accent-purple/20 transition-all"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Security Settings */}
        <GlassCard glow="blue">
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="p-2 rounded-lg bg-accent-blue/20">
                <Shield className="h-6 w-6 text-accent-blue" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-text-primary">Security</h2>
                <p className="text-sm text-text-secondary">Manage your password and security settings</p>
              </div>
            </div>

            <div className="space-y-4">
              <button className="w-full md:w-auto px-6 py-3 rounded-xl bg-secondary-bg border border-white/10 text-text-primary hover:border-accent-blue hover:shadow-glow-md transition-all">
                Change Password
              </button>
              <button className="w-full md:w-auto px-6 py-3 rounded-xl bg-secondary-bg border border-white/10 text-text-primary hover:border-accent-purple hover:shadow-glow-purple-md transition-all ml-0 md:ml-4 mt-4 md:mt-0">
                Enable Two-Factor Authentication
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Save Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-end gap-4"
        >
          {saved && (
            <motion.span
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-semantic-success flex items-center gap-2"
            >
              <Save className="h-5 w-5" />
              Settings saved successfully!
            </motion.span>
          )}
          <button
            onClick={handleSaveProfile}
            disabled={loading}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-accent-purple via-accent-blue to-accent-cyan text-white font-semibold hover:shadow-glow-lg focus:outline-none focus:ring-2 focus:ring-accent-purple focus:ring-offset-2 focus:ring-offset-primary-bg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
