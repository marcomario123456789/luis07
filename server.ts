import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { addDays, subHours } from 'date-fns';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Persistence path
const DATA_FILE = path.join(process.cwd(), 'machinery_data.json');

// Initial state
let machineries = [];

try {
  if (fs.existsSync(DATA_FILE)) {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    machineries = parsed.map((m: any) => ({
      ...m,
      endsAt: new Date(m.endsAt),
      bids: m.bids.map((b: any) => ({ ...b, timestamp: new Date(b.timestamp) }))
    }));
  } else {
    // Default data if no file exists
    machineries = [
      {
        id: '1',
        type: 'Excavadora',
        model: '320D',
        brand: 'Caterpillar',
        year: 2019,
        hours: 4500,
        location: 'Lima, Perú',
        condition: 'Excelente',
        description: 'Excavadora CAT 320D en excelente estado. Mantenimiento preventivo al día, motor revisado 500 horas atrás. Incluye cucharón 0.9m³ y martillo hidráulico.',
        basePrice: 120000,
        currentBid: 145000,
        endsAt: addDays(new Date(), 2),
        sellerId: 's1',
        sellerName: 'Constructora Andes SAC',
        images: [
          'https://images.unsplash.com/photo-1579482811466-23136a5666ca?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1570535308696-22441c09831d?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1586864387917-af7097f72f2c?auto=format&fit=crop&q=80&w=800'
        ],
        bids: [
          { id: 'b1', userId: 'u1', userName: 'J. Ramírez', amount: 145000, timestamp: subHours(new Date(), 2) },
          { id: 'b2', userId: 'u2', userName: 'M. Torres', amount: 138000, timestamp: subHours(new Date(), 4) }
        ]
      },
      {
        id: '2',
        type: 'Grúa',
        model: '120 EC-H 8',
        brand: 'Liebherr',
        year: 2017,
        hours: 8200,
        location: 'Arequipa, Perú',
        condition: 'Bueno',
        description: 'Grúa torre Liebherr con capacidad máxima 8 toneladas. Radio de trabajo hasta 60m. Certificada para trabajo en zonas de alta sismicidad.',
        basePrice: 350000,
        currentBid: 485000,
        endsAt: addDays(new Date(), 1),
        sellerId: 's2',
        sellerName: 'Grúas del Sur EIRL',
        images: [
          'https://images.unsplash.com/photo-1541625602330-2277a1cd1f59?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1534067783941-51c9c23eccfd?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1493397665643-c5afe5759fe4?auto=format&fit=crop&q=80&w=800'
        ],
        bids: [
          { id: 'b3', userId: 'u3', userName: 'Consorcio Lima', amount: 485000, timestamp: subHours(new Date(), 1) }
        ]
      },
      {
        id: '3',
        type: 'Bulldozer',
        model: 'D65EX-17',
        brand: 'Komatsu',
        year: 2020,
        hours: 2100,
        location: 'Cusco, Perú',
        condition: 'Excelente',
        description: 'Bulldozer Komatsu D65 con solo 2,100 horas. Hoja semiuniversal de 3.9m, ripper monoshank trasero.',
        basePrice: 180000,
        currentBid: 197500,
        endsAt: addDays(new Date(), 3),
        sellerId: 's3',
        sellerName: 'Minería Alta Andina SA',
        images: [
          'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1621533033504-2660a5e2f753?auto=format&fit=crop&q=80&w=800'
        ],
        bids: []
      }
    ];
  }
} catch (error) {
  console.error("Failed to load persistence:", error);
}

const saveData = () => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(machineries, null, 2));
  } catch (error) {
    console.error("Failed to save persistence:", error);
  }
};

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    maxHttpBufferSize: 1e7 // 10MB
  });
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  const userSockets = new Map(); // userId -> socketId

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("auth", (userId) => {
      userSockets.set(userId, socket.id);
      socket.emit("initial:data", machineries);
    });

    socket.on("bid:place", ({ machineryId, userId, userName, amount }) => {
      const machineryIndex = machineries.findIndex(m => m.id === machineryId);
      if (machineryIndex === -1) return;

      const machinery = machineries[machineryIndex];
      const previousTopBidderId = machinery.bids[0]?.userId;

      // Update state
      const newBid = {
        id: Math.random().toString(36).substr(2, 9),
        userId,
        userName,
        amount,
        timestamp: new Date()
      };

      machinery.currentBid = amount;
      machinery.bids = [newBid, ...machinery.bids];

      saveData();

      // Broadcast update to all
      io.emit("bid:update", machinery);

      // Notify previous top bidder if they were outbid
      if (previousTopBidderId && previousTopBidderId !== userId) {
        const outbidSocketId = userSockets.get(previousTopBidderId);
        if (outbidSocketId) {
          io.to(outbidSocketId).emit("notification:new", {
            id: Math.random().toString(36).substr(2, 9),
            type: 'outbid',
            message: `¡Has sido superado! Nueva puja de $${amount.toLocaleString()} en ${machinery.brand} ${machinery.model}`,
            machineryId,
            timestamp: new Date(),
            read: false
          });
        }
      }
    });

    socket.on("machinery:create", (newMachine) => {
      const machine = {
        ...newMachine,
        id: Math.random().toString(36).substr(2, 9),
        currentBid: newMachine.basePrice,
        bids: [],
        endsAt: new Date(newMachine.endsAt)
      };
      machineries = [machine, ...machineries];
      saveData();
      io.emit("machinery:new", machine);
    });

    socket.on("disconnect", () => {
      for (const [userId, socketId] of userSockets.entries()) {
        if (socketId === socket.id) {
          userSockets.delete(userId);
          break;
        }
      }
    });
  });

  // Simulated "Other User" Bidding Logic
  // This is a server-side bot to trigger "outbid" events for the user
  setInterval(() => {
    const randomMachine = machineries[Math.floor(Math.random() * machineries.length)];
    if (randomMachine.bids.length > 0) {
      const lastBidderId = randomMachine.bids[0].userId;
      
      // Only bid if the last bidder was a real user (we'll check for 'currentUser' or similar later)
      // For this demo, if the last bidder is Luis Meza, the bot will outbid him
      if (randomMachine.bids[0].userName.includes('Luis') || lastBidderId.includes('user')) {
        const amount = randomMachine.currentBid + (Math.floor(Math.random() * 5) + 1) * 1000;
        const botName = "Industrial Pro " + Math.floor(Math.random() * 99);
        
        const newBid = {
          id: Math.random().toString(36).substr(2, 9),
          userId: 'bot-' + Math.random().toString(36).substr(2, 5),
          userName: botName,
          amount,
          timestamp: new Date()
        };

        randomMachine.currentBid = amount;
        randomMachine.bids = [newBid, ...randomMachine.bids];

        io.emit("bid:update", randomMachine);

        // Notify outbid user
        const outbidSocketId = userSockets.get(lastBidderId);
        if (outbidSocketId) {
          io.to(outbidSocketId).emit("notification:new", {
            id: Math.random().toString(36).substr(2, 9),
            type: 'outbid',
            message: `¡Nueva puja! ${botName} ofreció $${amount.toLocaleString()} por ${randomMachine.brand} ${randomMachine.model}`,
            machineryId: randomMachine.id,
            timestamp: new Date(),
            read: false
          });
        }
      }
    }
  }, 15000); // Check every 15 seconds

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
