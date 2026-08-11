import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Camera, Loader2, Check, LogOut, Shield } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { api } from '../../../lib/api';
import toast from 'react-hot-toast';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type View = 'profile' | 'settings';

export default function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const { user, updateUser, logout } = useAuthStore();
  const [isUpdating, setIsUpdating] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [view, setView] = useState<View>('profile');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    bio: user?.bio || '',
    avatarUrl: user?.avatarUrl || undefined,
  });

  // Reset form when modal opens
  const open = isOpen;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.displayName.trim()) {
      toast.error('Display name is required');
      return;
    }
    setIsUpdating(true);
    try {
      const updated = await api.updateProfile({
        displayName: formData.displayName,
        bio: formData.bio || null,
        avatarUrl: formData.avatarUrl || null,
      });
      updateUser(updated);
      toast.success('Profile updated!');
      onClose();
    } catch (error) {
      toast.error((error as Error).message || 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be under 10MB');
      return;
    }
    setUploadingAvatar(true);
    try {
      const result = await api.uploadFile(file);
      setFormData((f) => ({ ...f, avatarUrl: result.url }));
      toast.success('Avatar uploaded!');
    } catch (err) {
      toast.error((err as Error).message || 'Upload failed');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    setFormData({
      displayName: user?.displayName || '',
      bio: user?.bio || '',
      avatarUrl: user?.avatarUrl || undefined,
    });
    setView('profile');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-scrim backdrop-blur-sm z-40"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-surface border border-soft rounded-2xl shadow-2xl z-50 overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-soft">
              <div className="flex items-center gap-2">
                {view === 'settings' && (
                  <button onClick={() => setView('profile')} className="p-1 text-muted hover:text-primary">
                    ←
                  </button>
                )}
                <h2 className="text-lg font-semibold text-primary">
                  {view === 'profile' ? 'Edit Profile' : 'Settings'}
                </h2>
              </div>
              <button onClick={handleClose} className="p-2 text-muted hover:text-primary hover:bg-hover rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {view === 'profile' ? (
              <form onSubmit={handleSubmit} className="p-4 space-y-5 overflow-y-auto">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />

                {/* Avatar */}
                <div className="flex justify-center">
                  <div className="relative">
                {(formData.avatarUrl || user?.avatarUrl) ? (
                  <img
                    src={(formData.avatarUrl || user?.avatarUrl) as string}
                    alt=""
                    className="w-24 h-24 rounded-full object-cover"
                  />
                    ) : (
                      <div className="w-24 h-24 rounded-full gradient-funky flex items-center justify-center">
                        <User className="w-10 h-10 text-on-funky" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="absolute bottom-0 right-0 p-2 bg-[#5eead4] text-on-funky rounded-full shadow-lg hover:bg-[#34d399] transition-colors disabled:opacity-50"
                    >
                      {uploadingAvatar ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Camera className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary mb-2">Display Name</label>
                  <input
                    type="text"
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-input border border-soft rounded-xl text-primary placeholder:text-disabled focus:outline-none focus:border-[#5eead4]/60 focus:ring-2 focus:ring-[#5eead4]/20 text-sm"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary mb-2">Username</label>
                  <div className="flex items-center px-4 py-2.5 bg-input/60 border border-subtle rounded-xl text-muted text-sm">
                    @{user?.username}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary mb-2">Email</label>
                  <div className="flex items-center px-4 py-2.5 bg-input/60 border border-subtle rounded-xl text-muted text-sm">
                    {user?.email}
                    {user?.emailVerified && <Shield className="w-4 h-4 ml-auto text-green-400" />}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary mb-2">Bio</label>
                  <textarea
                    value={formData.bio || ''}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-input border border-soft rounded-xl text-primary placeholder:text-disabled focus:outline-none focus:border-[#5eead4]/60 focus:ring-2 focus:ring-[#5eead4]/20 text-sm resize-none"
                    placeholder="Tell people about yourself..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="w-full py-3 gradient-funky font-semibold rounded-xl hover:shadow-lg hover:shadow-[#5eead4]/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Check className="w-5 h-5" /> Save Changes</>}
                </button>

                <button
                  type="button"
                  onClick={() => setView('settings')}
                  className="w-full py-2.5 text-sm text-muted hover:text-primary transition-colors"
                >
                  Settings & Account →
                </button>

                <button
                  type="button"
                  onClick={() => { logout(); handleClose(); }}
                  className="w-full py-2.5 flex items-center justify-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors rounded-xl hover:bg-red-500/10"
                >
                  <LogOut className="w-4 h-4" /> Log out
                </button>
              </form>
            ) : (
              <div className="p-4 space-y-2 overflow-y-auto flex-1">
                <SettingsItem
                  icon={<Shield className="w-5 h-5" />}
                  title="Privacy"
                  desc="Manage who can contact you"
                />
                <SettingsItem
                  icon={<Camera className="w-5 h-5" />}
                  title="Media auto-download"
                  desc="Off (coming soon)"
                  disabled
                />
                <SettingsItem icon={<User className="w-5 h-5" />} title="Blocked users" desc="Coming soon" disabled />
                <p className="text-xs text-disabled text-center pt-4">
                  Pulse v1.0.0 · Real-time AI chat
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SettingsItem({
  icon,
  title,
  desc,
  disabled,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  disabled?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-input'
      }`}
    >
      <div className="w-10 h-10 rounded-lg bg-hover flex items-center justify-center text-muted">
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-primary">{title}</p>
        <p className="text-xs text-muted">{desc}</p>
      </div>
    </button>
  );
}
