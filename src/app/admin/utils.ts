'use client';

import { toast } from 'sonner';

// Validation schemas
export const emailSchema = {
  validate: (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) return 'Email is required';
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    return '';
  }
};

export const passwordSchema = {
  validate: (password: string) => {
    if (!password.trim()) return 'Password is required';
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/(?=.*[a-z])/.test(password)) return 'Password must contain at least one lowercase letter';
    if (!/(?=.*[A-Z])/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/(?=.*\d)/.test(password)) return 'Password must contain at least one number';
    return '';
  }
};

// API call functions
export const adminApi = {
  changeEmail: async (userId: string, newEmail: string) => {
    try {
      const response = await fetch('/api/admin/users/change-email', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newEmail })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to change email');
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  changePassword: async (userId: string, newPassword: string) => {
    try {
      const response = await fetch('/api/admin/users/change-password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newPassword })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to change password');
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  getUsers: async () => {
    try {
      const response = await fetch('/api/admin/users');
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch users');
      }

      return data;
    } catch (error) {
      throw error;
    }
  }
};

// Types
export interface User {
  _id: string;
  email: string;
  role: 'admin' | 'teacher';
  isApproved: boolean;
  createdAt: string;
}

export interface ChangeEmailFormData {
  userId: string;
  newEmail: string;
}

export interface ChangePasswordFormData {
  userId: string;
  newPassword: string;
  confirmPassword: string;
}