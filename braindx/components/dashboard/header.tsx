"use client";

import { useState, useEffect } from 'react';
import { User } from '@/utils/auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { notificationApi } from '@/lib/api';
import { useRealtimeNotifications } from '@/hooks/use-realtime';

interface HeaderProps {
  user: User;
}

export function Header({ user }: HeaderProps) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const { isConnected } = useRealtimeNotifications();

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const result = await notificationApi.getUnreadCount();
        setUnreadCount(result.count);
      } catch (error) {
        console.error('Failed to fetch unread count:', error);
      }
    };

    fetchUnreadCount();
    
    // Refresh unread count every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Listen for real-time notifications to update count
  useEffect(() => {
    const handleRealtimeNotification = () => {
      setUnreadCount(prev => prev + 1);
    };

    const handleNotificationCountUpdate = () => {
      setUnreadCount(prev => prev + 1);
    };

    window.addEventListener('realtime-notification', handleRealtimeNotification);
    window.addEventListener('notification-count-update', handleNotificationCountUpdate);
    
    return () => {
      window.removeEventListener('realtime-notification', handleRealtimeNotification);
      window.removeEventListener('notification-count-update', handleNotificationCountUpdate);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Implement search functionality
      console.log('Searching for:', searchQuery);
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h2 className="text-xl font-semibold text-gray-900">
              Welcome back, {user.name}!
            </h2>
            <Badge variant="secondary" className="ml-3">
              {user.role}
            </Badge>
          </div>

          <div className="flex items-center space-x-4">
            {/* Connection Status */}
            <div className="flex items-center space-x-2">
              <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-xs text-gray-500">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            {/* Search */}
            <form onSubmit={handleSearch} className="hidden sm:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search projects, tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </form>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="sm"
              className="relative"
              onClick={() => {
                // Open notification panel
                const event = new CustomEvent('toggle-notifications');
                window.dispatchEvent(event);
              }}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
