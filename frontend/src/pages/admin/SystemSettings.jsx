import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { getSettings, updateSettings } from '../../services/settingService';
import toast from 'react-hot-toast';

const SystemSettings = () => {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getSettings();
        setSettings(data);
      } catch (error) {
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(settings);
      toast.success('Settings updated');
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  return (
    <div>
      <PageHeader title="System Settings" subtitle="Configure system parameters" icon="⚙️" />
      <div className="card max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          {Object.entries(settings).map(([key, value]) => (
            <div key={key}>
              <label className="block text-sm font-medium mb-1 capitalize">{key.replace(/_/g, ' ')}</label>
              <input
                type="text"
                value={value || ''}
                onChange={(e) => handleChange(key, e.target.value)}
                className="input-field"
              />
            </div>
          ))}
          <button type="submit" className="btn-primary">Save Settings</button>
        </form>
      </div>
    </div>
  );
};

export default SystemSettings;