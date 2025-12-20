'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { LucideMail, LucideUser, LucideCheck, LucideAlertCircle, LucideRefreshCw } from 'lucide-react';
import { adminApi, emailSchema, User } from '../utils';
import { toast } from 'sonner';

export default function ChangeEmailPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newEmail, setNewEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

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
    if (user) {
      setNewEmail(user.email);
      setEmailError('');
    }
  };

  const handleEmailChange = (value: string) => {
    setNewEmail(value);
    setEmailError(emailSchema.validate(value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedUser) {
      toast.error('Please select a user');
      return;
    }

    const emailValidationError = emailSchema.validate(newEmail);
    if (emailValidationError) {
      setEmailError(emailValidationError);
      toast.error(emailValidationError);
      return;
    }

    if (newEmail === selectedUser.email) {
      toast.error('New email cannot be the same as current email');
      return;
    }

    try {
      setSubmitting(true);
      
      const result = await adminApi.changeEmail(selectedUser._id, newEmail);
      
      toast.success('Email updated successfully!');
      
      // Update local state
      setSelectedUser({ ...selectedUser, email: newEmail });
      setUsers(users.map(u => 
        u._id === selectedUser._id ? { ...u, email: newEmail } : u
      ));
      
      // Reset form
      setNewEmail('');
      setSelectedUser(null);
      setEmailError('');
      
    } catch (error: any) {
      toast.error(error.message || 'Failed to update email');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user._id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Email Management</h1>
        <p className="text-text-secondary mt-2">
          Change user email addresses securely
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
              Choose a user to change their email address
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
                                {user.isApproved ? 'Approved' : 'Pending'}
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

        {/* Email Change Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LucideMail className="w-5 h-5" />
              Change Email Address
            </CardTitle>
            <CardDescription>
              Update the email address for the selected user
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedUser ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Current User Info */}
                <div className="p-4 bg-bg-secondary rounded-lg border border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-text-tertiary">Current User</p>
                      <p className="font-medium text-text-primary">{selectedUser.email}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-sm text-text-secondary">
                          ID: {selectedUser._id}
                        </span>
                        <span className="text-sm text-text-secondary">
                          Role: {selectedUser.role}
                        </span>
                        <span className="text-sm text-text-secondary">
                          Joined: {new Date(selectedUser.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* New Email Input */}
                <div className="space-y-2">
                  <label htmlFor="newEmail" className="block text-sm font-medium text-text-primary">
                    New Email Address
                  </label>
                  <div className="relative">
                    <input
                      id="newEmail"
                      type="email"
                      value={newEmail}
                      onChange={(e) => handleEmailChange(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg bg-bg-secondary focus:outline-none focus:ring-2 ${
                        emailError
                          ? 'border-error focus:ring-error'
                          : 'border-border focus:ring-primary-500'
                      }`}
                      placeholder="Enter new email address"
                    />
                    <LucideMail className="absolute right-3 top-3 w-5 h-5 text-text-tertiary" />
                  </div>
                  {emailError && (
                    <div className="flex items-center gap-2 text-error text-sm">
                      <LucideAlertCircle className="w-4 h-4" />
                      {emailError}
                    </div>
                  )}
                </div>

                {/* Security Notice */}
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <LucideAlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-800">Security Notice</p>
                      <p className="text-sm text-yellow-700 mt-1">
                        Changing a user's email will:
                      </p>
                      <ul className="text-sm text-yellow-700 mt-1 list-disc list-inside space-y-1">
                        <li>Update the login email for this account</li>
                        <li>Require the user to verify the new email address</li>
                        <li>Send a notification to both old and new email addresses</li>
                        <li>Log this change in the system audit trail</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting || !!emailError || newEmail === selectedUser.email}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                    submitting || !!emailError || newEmail === selectedUser.email
                      ? 'bg-gray-400 cursor-not-allowed text-gray-700'
                      : 'bg-primary-500 hover:bg-primary-600 text-white'
                  }`}
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <LucideRefreshCw className="w-4 h-4 animate-spin" />
                      Updating Email...
                    </span>
                  ) : (
                    'Update Email Address'
                  )}
                </button>
              </form>
            ) : (
              <div className="text-center py-12">
                <LucideUser className="w-12 h-12 text-text-tertiary mx-auto mb-4" />
                <p className="text-text-secondary">Select a user to change their email address</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}