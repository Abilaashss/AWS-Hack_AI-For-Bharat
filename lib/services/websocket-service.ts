import { Server as NetServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { NextApiRequest, NextApiResponse } from 'next';
import { verifyToken } from '@/lib/auth/jwt';

export type NextApiResponseServerIO = NextApiResponse & {
    socket: {
        server: NetServer & {
            io: SocketIOServer;
        };
    };
};

export class WebSocketService {
    private io: SocketIOServer | null = null;
    private projectRooms: Map<string, Set<string>> = new Map();

    init(server: NetServer) {
        if (this.io) {
            console.log('Socket.io already initialized');
            return;
        }

        this.io = new SocketIOServer(server, {
            path: '/api/socket',
            addTrailingSlash: false,
            cors: {
                origin: '*', // In production, restrict this to your domain
                methods: ['GET', 'POST'],
            },
        });

        console.log('Socket.io initialized');

        // Middleware for authentication
        this.io.use(async (socket, next) => {
            try {
                const token = socket.handshake.auth.token;
                if (!token) {
                    return next(new Error('Authentication error: Token required'));
                }

                const user = verifyToken(token);
                // Attach user info to socket
                socket.data.user = user;
                next();
            } catch (err) {
                next(new Error('Authentication error: Invalid token'));
            }
        });

        this.io.on('connection', (socket) => {
            console.log(`User connected: ${socket.id}, User ID: ${socket.data.user.id}`);

            // Handle joining a project room
            socket.on('join-project', (projectId: string) => {
                socket.join(`project:${projectId}`);
                console.log(`User ${socket.data.user.id} joined project ${projectId}`);

                // Track presence
                if (!this.projectRooms.has(projectId)) {
                    this.projectRooms.set(projectId, new Set());
                }
                this.projectRooms.get(projectId)!.add(socket.data.user.id);

                // Broadcast presence update
                this.broadcastToProject(
                    projectId,
                    'presence-update',
                    Array.from(this.projectRooms.get(projectId) || [])
                );
            });

            // Handle leaving a project room
            socket.on('leave-project', (projectId: string) => {
                socket.leave(`project:${projectId}`);
                console.log(`User ${socket.data.user.id} left project ${projectId}`);

                // Update presence
                const room = this.projectRooms.get(projectId);
                if (room) {
                    room.delete(socket.data.user.id);
                    if (room.size === 0) {
                        this.projectRooms.delete(projectId);
                    } else {
                        // Broadcast presence update
                        this.broadcastToProject(
                            projectId,
                            'presence-update',
                            Array.from(room)
                        );
                    }
                }
            });

            // Handle content changes (Operational Transformation simplified)
            socket.on('content-change', (data: { projectId: string; contentId: string; delta: any }) => {
                // Broadcast the change to everyone else in the room
                socket.to(`project:${data.projectId}`).emit('receive-content-change', {
                    userId: socket.data.user.id,
                    contentId: data.contentId,
                    delta: data.delta,
                    timestamp: new Date().toISOString()
                });
            });

            socket.on('disconnect', () => {
                console.log(`User disconnected: ${socket.id}`);
                // The socket object automatically leaves all its rooms upon disconnection
                // Cleanup presence from all rooms this user was in
                for (const [projectId, users] of this.projectRooms.entries()) {
                    if (users.has(socket.data.user.id)) {
                        users.delete(socket.data.user.id);
                        if (users.size === 0) {
                            this.projectRooms.delete(projectId);
                        } else {
                            this.io?.to(`project:${projectId}`).emit('presence-update', Array.from(users));
                        }
                    }
                }
            });
        });
    }

    getIO(): SocketIOServer | null {
        return this.io;
    }

    broadcastToProject(projectId: string, event: string, data: any) {
        if (this.io) {
            this.io.to(`project:${projectId}`).emit(event, data);
        }
    }
}

export const webSocketService = new WebSocketService();
