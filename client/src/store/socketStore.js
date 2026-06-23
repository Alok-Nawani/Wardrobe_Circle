import { create } from 'zustand';
import { io } from 'socket.io-client';

const useSocketStore = create((set, get) => ({
  socket: null,
  isConnected: false,
  notifications: [],
  unreadNotifications: 0,

  connect: (accessToken) => {
    if (get().socket?.connected) return;

    const socket = io(import.meta.env.VITE_SOCKET_URL, {
      auth: { token: accessToken },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      set({ isConnected: true });
    });

    socket.on('disconnect', () => {
      set({ isConnected: false });
    });

    socket.on('notification', (notification) => {
      set((state) => ({
        notifications:       [notification, ...state.notifications],
        unreadNotifications: state.unreadNotifications + 1,
      }));
    });

    set({ socket });
  },

  disconnect: () => {
    get().socket?.disconnect();
    set({ socket: null, isConnected: false });
  },

  joinRoom: (rentalId) => {
    get().socket?.emit('joinRoom', { rentalId });
  },

  leaveRoom: (rentalId) => {
    get().socket?.emit('leaveRoom', { rentalId });
  },

  clearUnread: () => set({ unreadNotifications: 0 }),
}));

export default useSocketStore;
