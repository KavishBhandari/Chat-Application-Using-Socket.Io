const io = require('socket.io-client');

// Create socket connection to your running server
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzU2MzYyNDY5LCJleHAiOjE3NTY0NDg4Njl9.NLHRE7L68vctV4LlGqfa2m7rGFPPd3l2P45dI09rXHI"
const socket = io('http://localhost:3000', {
  transports: ['websocket'],
  extraHeaders: {
    Authorization: `Bearer ${token}`
  }
});

console.log('Attempting to connect to server...');

// Connection events
socket.on('connect', () => {
  console.log('✅ Connected to server with ID:', socket.id);

  // Test sending a message after connection
  /*setTimeout(() => {
    console.log('Sending test message...');
    socket.emit('sendMessage', {
      roomId: 'test-room',
      userId: 'test-user-123',
      content: 'Hello from test client!',
      timestamp: new Date()
    });
  }, 1000);*/
});

socket.on('disconnect', (reason) => {
  console.log('❌ Disconnected:', reason);
});

socket.on('connect_error', (error) => {
  console.log('❌ Connection failed:', error);
});

socket.on('message:send', (data) => {
  console.log('✅ Message acknowledged:', data);
});

socket.on('message:receive', (data) => {
  console.log('📨 New message received:', data);
});


// Listen for any messages from server
socket.on('message', (data) => {
  console.log('📨 Received message:', data);
});

socket.on("presence:update", (data) => {
  console.log('📨 presence:update :::::::::::::', data);
})

// Handle other events
socket.onAny((event, data) => {
  console.log(`📢 Received event "${event}":`, data);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('Disconnecting...');
  socket.disconnect();
  process.exit(0);
});