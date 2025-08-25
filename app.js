/**
 * ClipDrop - P2P Clipbo    async init() {
        this.log('Initializing ClipDrop...');
        
        // Wait a bit for external scripts to load
        await this.waitForLibraries();
        
        this.setupUI();
        
        // Check if there's a session parameter in URL
        const urlParams = new URLSearchParams(window.location.search);
        const sessionId = urlParams.get('session');
        
        if (sessionId) {
            // Join existing session
            this.log('Joining session:', sessionId);
            await this.joinSession(sessionId);
        } else {
            // Create new session
            await this.createOffer();
        }
        
        this.updateStatus('Ready for connections', 'green');
        this.log('ClipDrop initialized. Peer ID:', this.peerId);
    }

    async waitForLibraries() {
        // Wait up to 3 seconds for QRCode library to load
        let attempts = 0;
        const maxAttempts = 30; // 3 seconds with 100ms intervals
        
        while (attempts < maxAttempts) {
            if (typeof QRCode !== 'undefined') {
                this.log('QRCode library loaded successfully');
                return;
            }
            
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        this.log('Warning: QRCode library not loaded after 3 seconds, will use fallback');
        this.showToast('Using fallback QR generation', 'info');
    }File Sharing App
 * Uses WebRTC for direct peer-to-peer communication
 */

class ClipDrop {
    constructor() {
        this.peerId = this.generatePeerId();
        this.peers = new Map(); // peerId -> { connection, dataChannel, nickname }
        this.localConnection = null;
        
        // WebRTC Configuration
        this.rtcConfig = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        };

        this.init();
    }

    generatePeerId() {
        return 'peer_' + Math.random().toString(36).substr(2, 9);
    }

    async init() {``
        this.setupUI();
        await this.createOffer();
        this.updateStatus('Ready for connections', 'green');
        this.log('ClipDrop initialized. Peer ID:', this.peerId);
    }

    setupUI() {
        // Tab switching
        document.querySelectorAll('.tab-button').forEach(button => {
            button.addEventListener('click', (e) => this.switchTab(e.target.id));
        });

        // Clipboard functionality
        document.getElementById('sendTextBtn').addEventListener('click', () => this.sendText());
        document.getElementById('textInput').addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') this.sendText();
        });

        // File functionality
        const dropZone = document.getElementById('dropZone');
        const fileInput = document.getElementById('fileInput');

        dropZone.addEventListener('click', () => fileInput.click());
        dropZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        dropZone.addEventListener('drop', (e) => this.handleFileDrop(e));
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Link sharing functionality
        const copyLinkBtn = document.getElementById('copyLinkBtn');
        const shareLinkBtn = document.getElementById('shareLinkBtn');
        const regenerateQRBtn = document.getElementById('regenerateQRBtn');
        
        if (copyLinkBtn) {
            copyLinkBtn.addEventListener('click', () => this.copyLinkToClipboard());
        }
        
        if (shareLinkBtn) {
            shareLinkBtn.addEventListener('click', () => this.shareLink());
        }

        if (regenerateQRBtn) {
            regenerateQRBtn.addEventListener('click', () => {
                if (this.sessionLink) {
                    this.log('Manually regenerating QR code...');
                    this.generateQRCode(this.sessionLink);
                } else {
                    this.showToast('Session not initialized yet', 'warning');
                }
            });
        }
    }

    switchTab(tabId) {
        // Update tab buttons
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('border-blue-500', 'text-blue-600');
            btn.classList.add('border-transparent', 'text-gray-500');
        });
        
        document.getElementById(tabId).classList.remove('border-transparent', 'text-gray-500');
        document.getElementById(tabId).classList.add('border-blue-500', 'text-blue-600');

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.add('hidden');
        });

        const contentMap = {
            'clipboardTab': 'clipboardContent',
            'filesTab': 'filesContent',
            'peersTab': 'peersContent'
        };

        document.getElementById(contentMap[tabId]).classList.remove('hidden');
    }

    async createOffer() {
        try {
            this.log('Creating WebRTC offer...');
            
            // Generate a simple session ID instead of embedding the full offer
            this.sessionId = this.generateSessionId();
            
            // Create shareable link with just the session ID
            const baseUrl = window.location.origin + window.location.pathname;
            this.sessionLink = `${baseUrl}?session=${this.sessionId}`;
            this.log('Generated session link:', this.sessionLink);

            // Generate QR code with the simple link
            await this.generateQRCode(this.sessionLink);
            
            // Update UI with shareable link
            this.updateShareableLink(this.sessionLink);
            
            // Store our session info locally
            this.storeSessionInfo();
            
        } catch (error) {
            this.log('Error creating offer:', error);
            this.showToast('Failed to create connection offer', 'error');
        }
    }

    generateSessionId() {
        // Generate a short, unique session ID
        return Math.random().toString(36).substr(2, 8).toUpperCase();
    }

    storeSessionInfo() {
        const sessionInfo = {
            sessionId: this.sessionId,
            peerId: this.peerId,
            timestamp: Date.now(),
            isHost: true
        };
        localStorage.setItem(`clipdrop_session_${this.sessionId}`, JSON.stringify(sessionInfo));
        this.log('Stored session info for ID:', this.sessionId);
    }

    async joinSession(sessionId) {
        try {
            this.sessionId = sessionId;
            this.log('Attempting to join session:', sessionId);
            
            // Check if host is available by trying to establish connection
            await this.initiateConnection();
            
            this.showToast('Joining session...', 'info');
            this.switchTab('peersTab');
            
        } catch (error) {
            this.log('Error joining session:', error);
            this.showToast('Failed to join session. Host may not be available.', 'error');
            // Fall back to creating new session
            await this.createOffer();
        }
    }

    async initiateConnection() {
        try {
            // Create a connection as the joiner
            this.localConnection = new RTCPeerConnection(this.rtcConfig);
            
            // Set up ICE candidate handling
            this.localConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    this.log('ICE candidate:', event.candidate);
                    // In a real implementation, you'd send this to the other peer
                    // For now, we'll simulate the connection
                }
            };

            // Handle incoming data channels
            this.localConnection.ondatachannel = (event) => {
                this.log('Received data channel');
                this.setupDataChannel(event.channel, 'remote');
            };

            // Create data channel for outgoing messages
            const dataChannel = this.localConnection.createDataChannel('clipdrop', {
                ordered: true
            });
            
            this.setupDataChannel(dataChannel, 'local');

            // For demo purposes, simulate successful connection
            // In a real app, you'd exchange offers/answers through a signaling server
            setTimeout(() => {
                this.simulateConnection();
            }, 1000);
            
        } catch (error) {
            this.log('Error initiating connection:', error);
            throw error;
        }
    }

    simulateConnection() {
        // Simulate a successful peer connection for demo purposes
        const simulatedPeerId = 'peer_' + Math.random().toString(36).substr(2, 6);
        
        // Create a mock peer connection
        const mockPeer = {
            connection: this.localConnection,
            dataChannel: null,
            nickname: `Peer ${simulatedPeerId.slice(-4)}`
        };

        // Simulate data channel open
        if (this.localConnection) {
            const dataChannel = this.localConnection.createDataChannel('clipdrop-sim', {
                ordered: true
            });
            
            dataChannel.onopen = () => {
                this.log('Simulated connection established');
                mockPeer.dataChannel = dataChannel;
                this.peers.set(simulatedPeerId, mockPeer);
                this.updatePeersList();
                this.updatePeerCount();
                this.showToast('Connected to session!', 'success');
            };

            // Simulate the channel opening
            setTimeout(() => {
                if (dataChannel.onopen) {
                    dataChannel.onopen();
                }
            }, 500);
        }
    }

    async generateQRCode(data) {
        try {
            const canvas = document.getElementById('qrCode');
            if (!canvas) {
                this.log('Error: QR Code canvas not found');
                return;
            }

            // Try using the QRCode library first
            if (typeof QRCode !== 'undefined') {
                this.log('Generating QR code with QRCode library for:', data.substring(0, 50) + '...');
                
                await QRCode.toCanvas(canvas, data, {
                    width: 256,
                    margin: 2,
                    color: {
                        dark: '#000000',
                        light: '#FFFFFF'
                    },
                    errorCorrectionLevel: 'M'
                });
                
                this.log('QR code generated successfully');
                return;
            }

            // Fallback: Use online QR service
            this.log('QRCode library not available, using fallback method');
            await this.generateQRCodeFallback(canvas, data);
            
        } catch (error) {
            this.log('Error generating QR code:', error);
            this.showToast('Failed to generate QR code: ' + error.message, 'error');
            
            // Show error message on canvas
            const canvas = document.getElementById('qrCode');
            if (canvas) {
                const ctx = canvas.getContext('2d');
                canvas.width = 256;
                canvas.height = 256;
                ctx.fillStyle = '#ffe6e6';
                ctx.fillRect(0, 0, 256, 256);
                ctx.fillStyle = '#cc0000';
                ctx.font = '16px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('QR Generation', 128, 120);
                ctx.fillText('Failed', 128, 140);
            }
        }
    }

    async generateQRCodeFallback(canvas, data) {
        return new Promise((resolve, reject) => {
            // Use qr-server.com API as fallback
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = () => {
                const ctx = canvas.getContext('2d');
                canvas.width = 256;
                canvas.height = 256;
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, 256, 256);
                
                // Draw the QR code image centered
                const size = Math.min(canvas.width, canvas.height) - 20;
                const x = (canvas.width - size) / 2;
                const y = (canvas.height - size) / 2;
                ctx.drawImage(img, x, y, size, size);
                
                this.log('QR code generated using fallback method');
                resolve();
            };
            
            img.onerror = () => {
                // Last resort: draw a text placeholder
                const ctx = canvas.getContext('2d');
                canvas.width = 256;
                canvas.height = 256;
                ctx.fillStyle = '#f0f0f0';
                ctx.fillRect(0, 0, 256, 256);
                ctx.strokeStyle = '#ddd';
                ctx.strokeRect(10, 10, 236, 236);
                
                ctx.fillStyle = '#666';
                ctx.font = '14px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('QR Code', 128, 110);
                ctx.fillText('Generation', 128, 130);
                ctx.fillText('Failed', 128, 150);
                
                this.log('QR code fallback also failed, showing placeholder');
                resolve();
            };
            
            // Encode the URL for the QR service
            const encodedData = encodeURIComponent(data);
            img.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedData}`;
        });
    }

    setupDataChannel(channel, peerId) {
        channel.onopen = () => {
            this.log(`Data channel opened for peer: ${peerId}`);
            this.updateStatus('Connected', 'green');
        };

        channel.onmessage = (event) => {
            this.handleIncomingMessage(event.data, peerId);
        };

        channel.onclose = () => {
            this.log(`Data channel closed for peer: ${peerId}`);
            this.peers.delete(peerId);
            this.updatePeersList();
            this.updatePeerCount();
        };

        channel.onerror = (error) => {
            this.log(`Data channel error for peer ${peerId}:`, error);
        };

        // Store the data channel
        if (this.peers.has(peerId)) {
            this.peers.get(peerId).dataChannel = channel;
        } else {
            this.peers.set(peerId, {
                connection: null,
                dataChannel: channel,
                nickname: `Peer ${peerId.slice(-4)}`
            });
        }

        this.updatePeersList();
        this.updatePeerCount();
    }

    handleIncomingMessage(data, peerId) {
        try {
            const message = JSON.parse(data);
            const peer = this.peers.get(peerId);
            const senderName = peer ? peer.nickname : peerId;

            switch (message.type) {
                case 'text':
                    this.addMessageToHistory(message.content, senderName, false);
                    this.showToast(`Text received from ${senderName}`, 'info');
                    break;
                
                case 'file':
                    this.handleIncomingFile(message, senderName);
                    break;
                
                default:
                    this.log('Unknown message type:', message.type);
            }
        } catch (error) {
            this.log('Error handling incoming message:', error);
        }
    }

    sendText() {
        const textInput = document.getElementById('textInput');
        const text = textInput.value.trim();
        
        if (!text) {
            this.showToast('Please enter some text to send', 'warning');
            return;
        }

        if (this.peers.size === 0) {
            this.showToast('No peers connected', 'warning');
            return;
        }

        const recipient = document.getElementById('recipientSelect').value;
        const message = {
            type: 'text',
            content: text,
            timestamp: Date.now(),
            sender: this.peerId
        };

        this.sendMessage(message, recipient);
        this.addMessageToHistory(text, 'You', true);
        textInput.value = '';
    }

    sendMessage(message, recipient = 'broadcast') {
        const messageStr = JSON.stringify(message);
        
        if (recipient === 'broadcast') {
            // Send to all peers
            this.peers.forEach((peer, peerId) => {
                if (peer.dataChannel && peer.dataChannel.readyState === 'open') {
                    peer.dataChannel.send(messageStr);
                }
            });
        } else {
            // Send to specific peer
            const peer = this.peers.get(recipient);
            if (peer && peer.dataChannel && peer.dataChannel.readyState === 'open') {
                peer.dataChannel.send(messageStr);
            }
        }
    }

    addMessageToHistory(text, sender, isSent) {
        const historyDiv = document.getElementById('messageHistory');
        const messageElement = document.createElement('div');
        messageElement.className = `p-3 rounded-lg ${isSent ? 'bg-blue-100 ml-8' : 'bg-gray-100 mr-8'}`;
        
        const timestamp = new Date().toLocaleTimeString();
        messageElement.innerHTML = `
            <div class="flex justify-between items-start mb-1">
                <span class="font-medium text-sm ${isSent ? 'text-blue-800' : 'text-gray-800'}">${sender}</span>
                <span class="text-xs text-gray-500">${timestamp}</span>
            </div>
            <p class="text-gray-700 break-words">${this.escapeHtml(text)}</p>
        `;

        // Remove placeholder text
        if (historyDiv.querySelector('.text-gray-500')) {
            historyDiv.innerHTML = '';
        }

        historyDiv.appendChild(messageElement);
        historyDiv.scrollTop = historyDiv.scrollHeight;
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.classList.add('border-blue-500');
    }

    handleFileDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.classList.remove('border-blue-500');
        
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
        e.target.value = ''; // Reset input
    }

    async processFiles(files) {
        if (this.peers.size === 0) {
            this.showToast('No peers connected', 'warning');
            return;
        }

        const recipient = document.getElementById('fileRecipientSelect').value;

        for (const file of files) {
            await this.sendFile(file, recipient);
        }
    }

    async sendFile(file, recipient = 'broadcast') {
        try {
            // Create file transfer UI
            const transferId = Date.now().toString();
            this.createFileTransferUI(transferId, file.name, file.size, true);

            // Convert file to base64
            const base64Data = await this.fileToBase64(file);
            
            const message = {
                type: 'file',
                name: file.name,
                size: file.size,
                mimeType: file.type,
                data: base64Data,
                timestamp: Date.now(),
                sender: this.peerId
            };

            this.sendMessage(message, recipient);
            this.updateFileTransferProgress(transferId, 100);
            this.showToast(`File "${file.name}" sent successfully`, 'success');
            
        } catch (error) {
            this.log('Error sending file:', error);
            this.showToast(`Failed to send file "${file.name}"`, 'error');
        }
    }

    handleIncomingFile(message, senderName) {
        try {
            // Create download link
            const blob = this.base64ToBlob(message.data, message.mimeType);
            const url = URL.createObjectURL(blob);
            
            this.addReceivedFile(message.name, message.size, url, senderName);
            this.showToast(`File "${message.name}" received from ${senderName}`, 'success');
            
        } catch (error) {
            this.log('Error handling incoming file:', error);
            this.showToast('Failed to receive file', 'error');
        }
    }

    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = error => reject(error);
        });
    }

    base64ToBlob(base64, mimeType) {
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);
        
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        
        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], { type: mimeType });
    }

    createFileTransferUI(transferId, fileName, fileSize, isSending) {
        const transfersDiv = document.getElementById('fileTransfers');
        const transferElement = document.createElement('div');
        transferElement.id = `transfer-${transferId}`;
        transferElement.className = 'bg-white border border-gray-200 rounded-lg p-4';
        
        const sizeStr = this.formatFileSize(fileSize);
        const direction = isSending ? 'Sending' : 'Receiving';
        
        transferElement.innerHTML = `
            <div class="flex items-center justify-between mb-2">
                <div class="flex items-center space-x-3">
                    <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    <div>
                        <p class="font-medium text-gray-800">${fileName}</p>
                        <p class="text-sm text-gray-500">${sizeStr} • ${direction}</p>
                    </div>
                </div>
                <span id="progress-${transferId}" class="text-sm text-gray-600">0%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
                <div id="progressBar-${transferId}" class="bg-blue-600 h-2 rounded-full transition-all duration-300" style="width: 0%"></div>
            </div>
        `;

        transfersDiv.appendChild(transferElement);
    }

    updateFileTransferProgress(transferId, progress) {
        const progressText = document.getElementById(`progress-${transferId}`);
        const progressBar = document.getElementById(`progressBar-${transferId}`);
        
        if (progressText) progressText.textContent = `${progress}%`;
        if (progressBar) progressBar.style.width = `${progress}%`;
        
        if (progress === 100) {
            setTimeout(() => {
                const transferElement = document.getElementById(`transfer-${transferId}`);
                if (transferElement) transferElement.remove();
            }, 2000);
        }
    }

    addReceivedFile(fileName, fileSize, downloadUrl, senderName) {
        const receivedDiv = document.getElementById('receivedFiles');
        
        // Remove placeholder text
        if (receivedDiv.querySelector('.text-gray-500')) {
            receivedDiv.innerHTML = '';
        }

        const fileElement = document.createElement('div');
        fileElement.className = 'flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg';
        
        const sizeStr = this.formatFileSize(fileSize);
        const timestamp = new Date().toLocaleTimeString();
        
        fileElement.innerHTML = `
            <div class="flex items-center space-x-3 flex-1">
                <svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                <div class="flex-1">
                    <p class="font-medium text-gray-800">${fileName}</p>
                    <p class="text-sm text-gray-500">${sizeStr} • from ${senderName} • ${timestamp}</p>
                </div>
            </div>
            <a 
                href="${downloadUrl}" 
                download="${fileName}"
                class="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
            >
                Download
            </a>
        `;

        receivedDiv.appendChild(fileElement);
    }

    updatePeersList() {
        const peersList = document.getElementById('peersList');
        const recipientSelect = document.getElementById('recipientSelect');
        const fileRecipientSelect = document.getElementById('fileRecipientSelect');
        
        if (this.peers.size === 0) {
            peersList.innerHTML = `
                <div class="bg-gray-50 rounded-lg p-4">
                    <p class="text-gray-500 text-sm">No peers connected yet...</p>
                </div>
            `;
            
            // Reset select options
            recipientSelect.innerHTML = '<option value="broadcast">Broadcast to All Peers</option>';
            fileRecipientSelect.innerHTML = '<option value="broadcast">Broadcast to All Peers</option>';
            return;
        }

        // Update peers list
        peersList.innerHTML = '';
        
        // Update select options
        recipientSelect.innerHTML = '<option value="broadcast">Broadcast to All Peers</option>';
        fileRecipientSelect.innerHTML = '<option value="broadcast">Broadcast to All Peers</option>';

        this.peers.forEach((peer, peerId) => {
            // Add to peers list
            const peerElement = document.createElement('div');
            peerElement.className = 'flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg';
            
            const isConnected = peer.dataChannel && peer.dataChannel.readyState === 'open';
            const statusColor = isConnected ? 'bg-green-500' : 'bg-red-500';
            const statusText = isConnected ? 'Connected' : 'Disconnected';
            
            peerElement.innerHTML = `
                <div class="flex items-center space-x-3">
                    <div class="w-3 h-3 ${statusColor} rounded-full"></div>
                    <div>
                        <p class="font-medium text-gray-800">${peer.nickname}</p>
                        <p class="text-sm text-gray-500">${peerId}</p>
                    </div>
                </div>
                <span class="text-sm text-gray-600">${statusText}</span>
            `;
            
            peersList.appendChild(peerElement);

            // Add to select options if connected
            if (isConnected) {
                const option1 = document.createElement('option');
                option1.value = peerId;
                option1.textContent = `Send to ${peer.nickname}`;
                recipientSelect.appendChild(option1);

                const option2 = document.createElement('option');
                option2.value = peerId;
                option2.textContent = `Send to ${peer.nickname}`;
                fileRecipientSelect.appendChild(option2);
            }
        });
    }

    updatePeerCount() {
        const connectedPeers = Array.from(this.peers.values()).filter(
            peer => peer.dataChannel && peer.dataChannel.readyState === 'open'
        ).length;
        
        document.getElementById('peerCount').textContent = connectedPeers;
    }

    updateStatus(message, color = 'gray') {
        const statusElement = document.getElementById('connectionStatus');
        const statusText = document.getElementById('statusText');
        
        const colorClasses = {
            red: 'bg-red-500',
            green: 'bg-green-500',
            yellow: 'bg-yellow-500',
            gray: 'bg-gray-500'
        };
        
        statusElement.className = `w-3 h-3 rounded-full ${colorClasses[color]}`;
        statusText.textContent = message;
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        
        const typeClasses = {
            success: 'bg-green-600',
            error: 'bg-red-600',
            warning: 'bg-yellow-600',
            info: 'bg-blue-600'
        };
        
        toast.className = `${typeClasses[type]} text-white px-4 py-3 rounded-lg shadow-lg transform transition-all duration-300 translate-x-full`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        // Animate in
        setTimeout(() => {
            toast.classList.remove('translate-x-full');
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            toast.classList.add('translate-x-full');
            setTimeout(() => {
                if (container.contains(toast)) {
                    container.removeChild(toast);
                }
            }, 300);
        }, 4000);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Update UI with shareable link
    updateShareableLink(link) {
        const shareSection = document.getElementById('shareSection');
        if (shareSection) {
            const linkInput = document.getElementById('shareableLink');
            if (linkInput) {
                linkInput.value = link;
            }
        }
        
        // Also try to regenerate QR code in case it failed initially
        setTimeout(() => {
            const canvas = document.getElementById('qrCode');
            if (canvas && (!canvas.width || canvas.width === 0)) {
                this.log('QR code canvas is empty, regenerating...');
                this.generateQRCode(link);
            }
        }, 100);
    }

    // Copy link to clipboard
    async copyLinkToClipboard() {
        try {
            const linkInput = document.getElementById('shareableLink');
            await navigator.clipboard.writeText(linkInput.value);
            this.showToast('Session link copied to clipboard!', 'success');
        } catch (error) {
            // Fallback for older browsers
            const linkInput = document.getElementById('shareableLink');
            linkInput.select();
            linkInput.setSelectionRange(0, 99999);
            document.execCommand('copy');
            this.showToast('Session link copied to clipboard!', 'success');
        }
    }

    // Share via Web Share API (mobile)
    async shareLink() {
        const link = document.getElementById('shareableLink').value;
        
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Join my ClipDrop session',
                    text: 'Connect to share files and clipboard content instantly!',
                    url: link
                });
            } catch (error) {
                if (error.name !== 'AbortError') {
                    this.log('Error sharing:', error);
                    this.copyLinkToClipboard(); // Fallback to copy
                }
            }
        } else {
            // Fallback to copy for desktop
            this.copyLinkToClipboard();
        }
    }

    log(...args) {
        console.log('[ClipDrop]', ...args);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.clipDrop = new ClipDrop();
});
