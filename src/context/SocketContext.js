import React, { createContext, useContext, useState, useEffect } from 'react';
import io from 'socket.io-client';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Initialize socket connection
    const token = localStorage.getItem('token');
    if (token) {
      const newSocket = io('http://localhost:5000', {
        auth: { token },
        transports: ['websocket', 'polling']
      });

      newSocket.on('connect', () => {
        console.log('Socket connected');
        setConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setConnected(false);
      });

      // Listen for notifications
      newSocket.on('notification', (data) => {
        console.log('New notification:', data);
        setNotifications(prev => [...prev, data]);
      });

      // Listen for score updates
      newSocket.on('scoreUpdate', (data) => {
        console.log('Score update received:', data);
        addNotification({
          type: 'score_update',
          title: 'Score Updated',
          message: `New score has been recorded`,
          timestamp: new Date()
        });
      });

      // Listen for attendance updates
      newSocket.on('attendanceUpdate', (data) => {
        console.log('Attendance update received:', data);
        addNotification({
          type: 'attendance_update',
          title: 'Attendance Updated',
          message: `Attendance has been recorded`,
          timestamp: new Date()
        });
      });

      setSocket(newSocket);

      // Cleanup on unmount
      return () => {
        newSocket.disconnect();
      };
    }
  }, []);

  const addNotification = (notification) => {
    setNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep only last 10
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const sendNotification = (data) => {
    if (socket && connected) {
      socket.emit('adminNotification', data);
    }
  };

  const value = {
    socket,
    connected,
    notifications,
    addNotification,
    removeNotification,
    clearNotifications,
    sendNotification
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};