"use client";

import { useEffect, useCallback } from 'react';
import { useSocket, TaskStatusUpdate, NotificationData } from '@/hooks/use-socket';
import useAuth from './use-auth';

export function useRealtimeNotifications() {
  const { 
    socket, 
    isConnected, 
    subscribeToNotifications, 
    unsubscribeFromNotifications 
  } = useSocket();
  const {
    user
  } = useAuth();

  useEffect(() => {
    console.log("user realtime",user,socket)
    if (!socket || !user) return;

    // Only show notifications for managers
    if (!['MANAGER', 'ADMIN'].includes(user.role)) {
      return;
    }

    const handleNotification = (data: NotificationData) => {
      // Only handle task status update notifications
      if (data.title === 'Task Status Updated') {
        const event = new CustomEvent('realtime-notification', { 
          detail: {
            ...data,
            id: `notification-${Date.now()}-${Math.random()}`
          }
        });
        window.dispatchEvent(event);
      }
    };

    subscribeToNotifications(user.id, handleNotification);

    return () => {
      unsubscribeFromNotifications(handleNotification);
    };
  }, [socket, user, subscribeToNotifications, unsubscribeFromNotifications]);
  console.log("isConnected realtime",isConnected)
  return { isConnected };
}


export function useRealtimeTaskUpdates(taskId: string, projectId: string) {
  const { 
    socket, 
    isConnected, 
    subscribeToTaskStatusUpdates,
    unsubscribeFromTaskStatusUpdates,
    emitTaskStatusUpdate
  } = useSocket();

  useEffect(() => {
    if (!socket || !projectId) return;

    const handleTaskStatusUpdate = (data: TaskStatusUpdate) => {
      // Only handle updates for the specific task
      if (data.taskId === taskId) {
        const event = new CustomEvent('realtime-task-status-update', { 
          detail: {
            ...data,
            id: `task-update-${data.taskId}-${Date.now()}`
          }
        });
        window.dispatchEvent(event);
      }
    };

    subscribeToTaskStatusUpdates(projectId, handleTaskStatusUpdate);

    return () => {
      unsubscribeFromTaskStatusUpdates(handleTaskStatusUpdate);
    };
  }, [socket, projectId, taskId, subscribeToTaskStatusUpdates, unsubscribeFromTaskStatusUpdates]);

  const updateTaskStatus = useCallback((status: string, message?: string) => {
    emitTaskStatusUpdate(taskId, projectId, status, message);
  }, [emitTaskStatusUpdate, taskId, projectId]);

  return { 
    isConnected, 
    updateTaskStatus 
  };
}
