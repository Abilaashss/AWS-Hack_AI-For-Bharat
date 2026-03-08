import { NextApiRequest } from 'next';
import { NextApiResponseServerIO, webSocketService } from '@/lib/services/websocket-service';

export const config = {
    api: {
        bodyParser: false,
    },
};

const ioHandler = (req: NextApiRequest, res: NextApiResponseServerIO) => {
    if (!res.socket.server.io) {
        console.log('*First use, starting Socket.io');
        webSocketService.init(res.socket.server);
    } else {
        console.log('socket.io already running');
    }
    res.end();
};

export default ioHandler;
