import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const NotificationContext = createContext();

export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        if (user) {
            const socketUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
            const newSocket = io(socketUrl);

            setSocket(newSocket);

            newSocket.on('connect', () => {
                console.log('Connected to notification server');
                newSocket.emit('join', user.id);
            });

            newSocket.on('notification', (data) => {
                console.log('New notification received:', data);
                toast.info(data.message, {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                });
            });

            return () => newSocket.close();
        }
    }, [user]);

    return (
        <NotificationContext.Provider value={{ socket }}>
            {children}
        </NotificationContext.Provider>
    );
};
