# Clip### 🔗 Peer-to-Peer Connections
- Direct WebRTC data channels for secure communication
- QR code-based connection establishment
- **NEW**: Shareable session links for easy invitation
- **NEW**: External QR scanning support (works with any QR app)
- **NEW**: Direct URL-based auto-joining
- Support for multiple peers in mesh network
- No relay servers or backend storage- P2P Clipboard & File Sharing

A browser-based peer-to-peer application for sharing clipboard text and files using WebRTC technology. No backend servers required - connections are established through QR code scanning.

## Features

### 🔗 Peer-to-Peer Connections
- Direct WebRTC data channels for secure communication
- QR code-based connection establishment
- Support for multiple peers in a mesh network
- No relay servers or backend storage

### 📋 Clipboard Sharing
- Real-time text sharing between connected devices
- Broadcast to all peers or send to specific peer
- Message history with timestamps and sender identification
- Keyboard shortcuts for quick sending (Ctrl+Enter)

### 📁 File Sharing
- Drag-and-drop file upload interface
- Support for multiple file types and sizes
- File transfer progress indication
- Download links for received files
- Send to all peers or specific peer

### 👥 Peer Management
- Live peer connection status
- Nickname assignment for easy identification
- Connection health monitoring
- Visual peer list with status indicators

### 🎨 Modern UI
- Mobile-first responsive design
- Clean, minimal interface with TailwindCSS
- Tab-based navigation (Clipboard, Files, Peers & QR)
- Toast notifications for user feedback
- Real-time status updates

## Technology Stack

- **Frontend**: HTML5, JavaScript (ES6), TailwindCSS
- **P2P Communication**: WebRTC Data Channels
- **QR Codes**: qrcode.js for generation, qr-scanner for reading
- **STUN Servers**: Google's public STUN servers for NAT traversal

## Setup & Usage

### 1. Local Development
```bash
# Clone or download the project
cd clipdrop

# Serve the files using any static server
# Option 1: Python
python -m http.server 8000

# Option 2: Node.js
npx serve .

# Option 3: VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```

### 2. Production Deployment
Upload the files to any static hosting service:
- GitHub Pages
- Netlify
- Vercel
- Firebase Hosting
- Any web server

### 3. Using ClipDrop

#### Connecting Peers:

**Method 1: QR Code (Original)**
1. Open ClipDrop on the first device
2. Navigate to "Peers & QR" tab
3. Share the QR code with other devices
4. On the second device, click "Scan QR Code" and scan the first device's code
5. Devices are now connected!

**Method 2: Direct Link Sharing (New)**
1. Open ClipDrop on the first device
2. Navigate to "Peers & QR" tab
3. Copy the shareable link using the "📋" button or share it directly with "📤 Share Link"
4. Send this link via messaging apps, email, or any other method
5. Recipients can simply click the link to join automatically
6. Or they can paste it in the "🔗 Join via Link" section

**Method 3: External QR Scanning (New)**
- The QR code now contains a clickable URL
- Users can scan it with any QR scanner app (not just within ClipDrop)
- Scanning automatically opens ClipDrop and connects to the session

#### Sharing Text:
1. Go to "Clipboard" tab
2. Type or paste text in the text area
3. Choose recipient (broadcast or specific peer)
4. Click "Send Text" or press Ctrl+Enter

#### Sharing Files:
1. Go to "Files" tab
2. Drag & drop files or click to browse
3. Choose recipient (broadcast or specific peer)
4. Files are automatically sent
5. Recipients can download files from the "Received Files" section

## Security & Privacy

- **End-to-End Encryption**: All communication is encrypted via WebRTC
- **No Server Storage**: No data is ever stored on external servers
- **Local Processing**: All file processing happens in the browser
- **Privacy by Design**: Only peers with the QR code can connect

## Browser Compatibility

ClipDrop works on modern browsers that support:
- WebRTC Data Channels
- Canvas API (for QR codes)
- File API
- Camera access (for QR scanning)

### Supported Browsers:
- Chrome/Chromium 56+
- Firefox 52+
- Safari 11+
- Edge 79+

### Mobile Support:
- iOS Safari 11+
- Chrome Mobile 56+
- Firefox Mobile 52+

## Limitations

1. **Signaling**: Currently uses QR codes for initial connection. For automatic reconnection, a signaling server would be needed.

2. **File Size**: Large files may cause memory issues in some browsers. Recommended max file size: 100MB.

3. **Network**: Peers must be able to establish direct connections. Corporate firewalls may block WebRTC.

4. **Persistence**: Connections don't persist across browser refreshes. Peers need to reconnect.

## Development

### Project Structure
```
clipdrop/
├── index.html          # Main HTML file with UI
├── app.js             # Core application logic
├── README.md          # This file
└── .github/
    └── instructions/
        └── instructions.md  # Project guidelines
```

### Key Classes and Methods

#### `ClipDrop` Class
- `init()`: Initialize the application
- `createOffer()`: Create WebRTC offer for new connections
- `handleQRScan()`: Process scanned QR codes
- `sendText()`: Send text messages to peers
- `sendFile()`: Send files to peers
- `updatePeersList()`: Update UI with current peer status

### Adding Features

The codebase is modular and well-commented. Common extension points:

1. **Enhanced File Support**: Modify `processFiles()` method
2. **Audio/Video**: Extend WebRTC setup in `createOffer()`
3. **Chat Features**: Enhance message handling in `handleIncomingMessage()`
4. **UI Themes**: Add CSS classes and theme switching logic

## Troubleshooting

### Connection Issues
- Ensure both devices have camera access for QR scanning
- Check if WebRTC is supported in your browser
- Try refreshing both devices and reconnecting
- Check network connectivity and firewall settings

### File Transfer Issues
- Large files may take time to transfer
- Ensure stable network connection
- Check browser memory limits for very large files

### QR Code Issues
- Ensure good lighting for QR scanning
- Try moving camera closer/further from QR code
- Check camera permissions in browser settings

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on multiple devices
5. Submit a pull request

## License

This project is open source and available under the MIT License.
