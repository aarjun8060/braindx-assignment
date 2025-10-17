"use client";

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { authService } from '@/utils/auth';
import { SOCKET_URL } from '@/config';

export interface SocketEvent {
  type: string;
  data: unknown;
}

export interface TaskStatusUpdate {
  taskId: string;
  projectId: string;
  oldStatus: string;
  newStatus: string;
  updatedBy: {
    userId: string;
    userName: string;
    userEmail: string;
  };
  taskTitle: string;
  timestamp: Date;
}

export interface NotificationData {
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';
  taskId?: string;
  projectId?: string;
  timestamp: Date;
}

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = authService.getToken();
    console.log('Socket connection attempt - Token:', token ? 'Present' : 'Missing');
    
    if (!token) {
      setError('No authentication token found');
      return;
    }

    const newSocket = io(SOCKET_URL, {
      transports: ['websocket'],
      auth: {
        token: token
      }
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      setError(null);
      console.log('Socket connected successfully');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Socket disconnected');
    });

    newSocket.on('connect_error', (err) => {
      setError(err.message);
      setIsConnected(false);
      console.error('Socket connection error:', err.message);
      console.error('Socket connection error details:', err);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);



  const subscribeToTaskStatusUpdates = (_projectId: string, callback: (data: TaskStatusUpdate) => void) => {
    if (socket) {
      socket.on('task-status-changed', callback);
    }
  };

  const unsubscribeFromTaskStatusUpdates = (callback: (data: TaskStatusUpdate) => void) => {
    if (socket) {
      socket.off('task-status-changed', callback);
    }
  };

  const subscribeToNotifications = (_userId: string, callback: (data: NotificationData) => void) => {
    if (socket) {
      socket.on('notification', callback);
    }
  };

  const unsubscribeFromNotifications = (callback: (data: NotificationData) => void) => {
    if (socket) {
      socket.off('notification', callback);
    }
  };

  const emitTaskStatusUpdate = (taskId: string, projectId: string, status: string, message?: string) => {
    if (socket) {
      socket.emit('task-status-update', {
        taskId,
        projectId,
        status,
        message
      });
    }
  };

  return {
    socket,
    isConnected,
    error,
    subscribeToTaskStatusUpdates,
    unsubscribeFromTaskStatusUpdates,
    subscribeToNotifications,
    unsubscribeFromNotifications,
    emitTaskStatusUpdate,
  };
}
