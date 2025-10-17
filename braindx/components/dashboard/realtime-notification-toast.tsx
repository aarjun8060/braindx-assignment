"use client";

import { useEffect, useState } from 'react';
import { useRealtimeNotifications } from '@/hooks/use-realtime';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

interface NotificationData {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';
  taskId?: string;
  projectId?: string;
  timestamp: Date;
}

export function RealtimeNotificationToast() {
  const [currentNotification, setCurrentNotification] = useState<NotificationData | null>(null);
  const { isConnected } = useRealtimeNotifications();

  useEffect(() => {
    const handleRealtimeNotification = (event: CustomEvent) => {
      const notification = event.detail as NotificationData;
      
      // Set only the latest notification
      setCurrentNotification(notification);

      // Auto-remove notification after 5 seconds
      setTimeout(() => {
        setCurrentNotification(null);
      }, 5000);
    };

    window.addEventListener('realtime-notification', handleRealtimeNotification as EventListener);

    return () => {
      window.removeEventListener('realtime-notification', handleRealtimeNotification as EventListener);
    };
  }, []);

  const removeNotification = () => {
    setCurrentNotification(null);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'WARNING':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'ERROR':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Info className="h-5 w-5 text-blue-600" />;
    }
  };

  const getAlertVariant = (type: string) => {
    switch (type) {
      case 'SUCCESS':
        return 'default';
      case 'WARNING':
        return 'destructive';
      case 'ERROR':
        return 'destructive';
      default:
        return 'default';
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case 'SUCCESS':
        return 'border-l-green-500';
      case 'WARNING':
        return 'border-l-yellow-500';
      case 'ERROR':
        return 'border-l-red-500';
      default:
        return 'border-l-blue-500';
    }
  };

  if (!isConnected || !currentNotification) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 w-96 max-w-sm">
      <Alert 
        variant={getAlertVariant(currentNotification.type)}
        className={`shadow-lg border-l-4 ${getBorderColor(currentNotification.type)} animate-in slide-in-from-right-full duration-300 !w-full`}
      >
        <div className="flex items-start space-x-3 !w-full">
          {getIcon(currentNotification.type)}
          <div className="flex-1 min-w-0">
            <AlertDescription className="font-semibold text-sm text-foreground whitespace-nowrap !w-full">
              {currentNotification.title}
            </AlertDescription>
            <AlertDescription className="text-xs text-muted-foreground mt-1 leading-relaxed whitespace-nowrap !w-full">
              {currentNotification.message}
            </AlertDescription>
            <AlertDescription className="text-xs text-muted-foreground mt-2 opacity-75">
              {new Date(currentNotification.timestamp).toLocaleTimeString()}
            </AlertDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={removeNotification}
            className="h-6 w-6 p-0 hover:bg-muted/50 flex-shrink-0"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      </Alert>
    </div>
  );
}
