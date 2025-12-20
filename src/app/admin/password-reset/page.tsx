'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { LucideKey, LucideUser, LucideCheck, LucideAlertCircle, LucideRefreshCw, LucideEye, LucideEyeOff } from 'lucide-react';
import { adminApi, passwordSchema, User } from '../utils';
import { toast } from 'sonner';

export default function PasswordResetPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getUsers();
      setUsers(data.users || []);
    } catch (error: any) {
      toast.error('Failed to load users');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserSelect = (userId: string) => {
    const user = users.find(u => u._id === userId);
    setSelectedUser(user || null);
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setConfirmError('');
  };

  const handlePasswordChange = (value: string) => {
    setNewPassword(value);
    setPasswordError(passwordSchema.validate(value));
    
    // Update confirm password error
    if (confirmPassword && value !== confirmPassword) {
      setConfirmError('Passwords do not match');
    } else {
      setConfirmError('');
    }
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    
    if (value !== newPassword) {
      setConfirmError('Passwords do not match');
    } else {
      setConfirmError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedUser) {
      toast.error('Please select a user');
      return;
    }

    const passwordValidationError = passwordSchema.validate(newPassword);
    if (passwordValidationError) {
      setPasswordError(passwordValidationError);
      toast.error(passwordValidationError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setConfirmError('Passwords do not match');
      toast.error('Passwords do not match');
      return;
    }

    try {
      setSubmitting(true);
      
      const result = await adminApi.changePassword(selectedUser._id, newPassword);
      
      toast.success('Password reset successfully!');
      
      // Reset form
      setNewPassword('');
      setConfirmPassword('');
      setSelectedUser(null);
      setPasswordError('');
      setConfirmError('');
      
    } catch (error: any) {
      toast.error(error.message || 'Failed to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user._id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    handlePasswordChange(password);
    handleConfirmPasswordChange(password);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Password Reset</h1>
        <p className="text-text-secondary mt-2">
          Reset user passwords securely
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Selection Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LucideUser className="w-5 h-5" />
              Select User
            </CardTitle>
            <CardDescription>
              Choose a user to reset their password
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by email or user ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-bg-secondary focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <LucideUser className="absolute right-3 top-2.5 w-4 h-4 text-text-tertiary" />
              </div>

              {/* User List */}
              <div className="max-h-80 overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <LucideRefreshCw className="w-6 h-6 text-text-tertiary animate-spin" />
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    No users found
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredUsers.map(user => (
                      <button
                        key={user._id}
                        onClick={() => handleUserSelect(user._id)}
                        className={`w-full p-3 rounded-lg border text-left transition-colors ${
                          selectedUser?._id === user._id
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-border hover:bg-bg-secondary'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-text-primary truncate">
                              {user.email}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`px-2 py-0.5 text-xs rounded-full ${
                                user.role === 'admin'
                                  ? 'bg-purple-100 text-purple-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}>
                                {user.role}
                              </span>
                              <span className={`px-2 py-0.5 text-xs rounded-full ${
                                user.isApproved
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {user.isApproved ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          </div>
                          {selectedUser?._id === user._id && (
                            <LucideCheck className="w-5 h-5 text-primary-500 flex-shrink-0" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Password Reset Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LucideKey className="w-5 h-5" />
              Reset Password
            </CardTitle>
            <CardDescription>
              Set a new password for the selected user
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedUser ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Current User Info */}
                <div className="p-4 bg-bg-secondary rounded-lg border border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-text-tertiary">Selected User</p>
                      <p className="font-medium text-text-primary">{selectedUser.email}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-sm text-text-secondary">
                          ID: {selectedUser._id}
                        </span>
                        <span className="text-sm text-text-secondary">
                          Role: {selectedUser.role}
                        </span>
                        <span className="text-sm text-text-secondary">
                          Status: {selectedUser.isApproved ? 'Approved' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Password Generator */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-text-primary">Password Requirements</p>
                    <ul className="text-sm text-text-secondary mt-1 list-disc list-inside space-y-1">
                      <li>At least 8 characters long</li>
                      <li>Contains uppercase and lowercase letters</li>
                      <li>Includes at least one number</li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={generateStrongPassword}
                    className="px-4 py-2 bg-secondary-500 text-white rounded-lg hover:bg-secondary-600 transition-colors"
                  >
                    Generate Password
                  </button>
                </div>

                {/* New Password Input */}
                <div className="space-y-2">
                  <label htmlFor="newPassword" className="block text-sm font-medium text-text-primary">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => handlePasswordChange(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg bg-bg-secondary focus:outline-none focus:ring-2 ${
                        passwordError
                          ? 'border-error focus:ring-error'
                          : 'border-border focus:ring-primary-500'
                      }`}
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-text-tertiary hover:text-text-primary"
                    >
                      {showPassword ? <LucideEyeOff className="w-5 h-5" /> : <LucideEye className="w-5 h-5" />}
                    </button>
                  </div>
                  {passwordError && (
                    <div className="flex items-center gap-2 text-error text-sm">
                      <LucideAlertCircle className="w-4 h-4" />
                      {passwordError}
                    </div>
                  )}
                </div>

                {/* Confirm Password Input */}
                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-text-primary">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg bg-bg-secondary focus:outline-none focus:ring-2 ${
                        confirmError
                          ? 'border-error focus:ring-error'
                          : 'border-border focus:ring-primary-500'
                      }`}
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-3 text-text-tertiary hover:text-text-primary"
                    >
                      {showConfirmPassword ? <LucideEyeOff className="w-5 h-5" /> : <LucideEye className="w-5 h-5" />}
                    </button>
                  </div>
                  {confirmError && (
                    <div className="flex items-center gap-2 text-error text-sm">
                      <LucideAlertCircle className="w-4 h-4" />
                      {confirmError}
                    </div>
                  )}
                </div>

                {/* Security Notice */}
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <LucideAlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-red-800">Important Security Notice</p>
                      <p className="text-sm text-red-700 mt-1">
                        Resetting a user's password will:
                      </p>
                      <ul className="text-sm text-red-700 mt-1 list-disc list-inside space-y-1">
                        <li>Immediately invalidate the user's current password</li>
                        <li>Require the user to login with the new password</li>
                        <li>Log this action in the security audit trail</li>
                        <li>Send a security notification to the user's email</li>
                      </ul>
                      <p className="text-sm font-medium text-red-800 mt-2">
                        The user will be logged out of all active sessions.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting || !!passwordError || !!confirmError || !newPassword || !confirmPassword}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                    submitting || !!passwordError || !!confirmError || !newPassword || !confirmPassword
                      ? 'bg-gray-400 cursor-not-allowed text-gray-700'
                      : 'bg-primary-500 hover:bg-primary-600 text-white'
                  }`}
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <LucideRefreshCw className="w-4 h-4 animate-spin" />
                      Resetting Password...
                    </span>
                  ) : (
                    'Reset Password'
                  )}
                </button>
              </form>
            ) : (
              <div className="text-center py-12">
                <LucideKey className="w-12 h-12 text-text-tertiary mx-auto mb-4" />
                <p className="text-text-secondary">Select a user to reset their password</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}