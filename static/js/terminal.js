let socket;
let term;
let fitAddon;
let sshConnected = false;

// Initialize xterm.js
function initTerminal() {
    term = new Terminal({
        cursorBlink: true,
        cursorStyle: 'block',
        fontSize: 14,
        fontFamily: '"SF Mono", "Monaco", "Inconsolata", "Fira Mono", monospace',
        theme: {
            background: '#1e1e1e',
            foreground: '#27ae60',
            cursor: '#27ae60',
            cursorAccent: '#1e1e1e',
            selection: 'rgba(39, 174, 96, 0.3)'
        },
        scrollback: 1000,
        tabStopWidth: 4
    });

    fitAddon = new FitAddon.FitAddon();
    term.loadAddon(fitAddon);
    
    term.open(document.getElementById('terminal'));
    fitAddon.fit();
    
    // Handle window resize
    window.addEventListener('resize', () => {
        fitAddon.fit();
    });

    // Send input to server
    term.onData(data => {
        if (socket && sshConnected) {
            socket.emit('input', { data: data });
        }
    });

    return term;
}

// Connect SSH
function connectSSH() {
    const username = document.getElementById('sshUsername').value;
    const password = document.getElementById('sshPassword').value;
    const statusMsg = document.getElementById('statusMessage');
    const connectBtn = document.getElementById('connectBtn');

    if (!username || !password) {
        statusMsg.className = 'status-message error';
        statusMsg.textContent = 'Please enter both username and password';
        return;
    }

    connectBtn.disabled = true;
    statusMsg.className = 'status-message';
    statusMsg.textContent = 'Connecting...';

    socket = io();

    socket.on('connect', () => {
        console.log('WebSocket connected');
    });

    socket.on('connected', (response) => {
        if (response.status === 'success') {
            statusMsg.className = 'status-message success';
            statusMsg.textContent = 'SSH connected successfully!';
            
            document.getElementById('connectionPanel').style.display = 'none';
            document.getElementById('terminalWrapper').style.display = 'flex';
            document.getElementById('terminalTitle').textContent = `ssh - ${username}@localhost`;
            
            sshConnected = true;
            connectBtn.disabled = false;
            
            // Focus terminal
            term.focus();
        } else {
            statusMsg.className = 'status-message error';
            statusMsg.textContent = response.message || 'Failed to connect';
            connectBtn.disabled = false;
        }
    });

    socket.on('output', (response) => {
        if (term) {
            term.write(response.data);
        }
    });

    socket.on('error', (error) => {
        console.error('Socket error:', error);
    });

    socket.on('disconnect', () => {
        console.log('Disconnected');
        if (sshConnected) {
            sshConnected = false;
            statusMsg.className = 'status-message error';
            statusMsg.textContent = 'Connection lost';
            connectBtn.disabled = false;
        }
    });

    // Send SSH credentials
    socket.emit('ssh_connect', {
        username: username,
        password: password
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initTerminal();
    
    // Welcome message
    term.writeln('\x1b[1;32mWelcome to SSH Terminal!\x1b[0m');
    term.writeln('Connect to your server to get started.\n');
});
