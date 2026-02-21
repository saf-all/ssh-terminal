# SSH Terminal Web Interface

A modern, web-based SSH terminal accessible from any browser. Built with Flask, Socket.IO, and xterm.js.

![SSH Terminal](https://img.shields.io/badge/Flask-3.0.3-blue)
![Python](https://img.shields.io/badge/Python-3.11+-green)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.6.0-purple)

## Features

- 🔐 **Secure Authentication** - Login required before accessing terminal
- 🖥️ **Full Terminal Emulation** - Powered by xterm.js with modern UI
- ⚡ **Real-time SSH** - WebSocket-based live terminal streaming
- 🎨 **Modern Design** - Clean, minimal interface with dark theme
- 📱 **Responsive** - Works on desktop and mobile browsers
- 🔓 **Session Management** - Multiple concurrent sessions supported

## Screenshots

![Terminal Interface](https://via.placeholder.com/800x500/1e1e1e/27ae60?text=SSH+Terminal+UI)

## Quick Start

### 1. Install Dependencies

```bash
cd ssh-terminal
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Run the Application

```bash
python app.py
```

The server will start on `http://localhost:5002`

### 3. Login

- **Username:** `admin`
- **Password:** `admin123`

### 4. Connect

Enter your SSH credentials (username/password) to connect to your server.

## Configuration

### Change Login Credentials

Edit `app.py`:

```python
if username == 'admin' and password == 'admin123':
```

### Change Port

```bash
python app.py --port 5002
```

Or edit `app.py`:

```python
socketio.run(app, host='0.0.0.0', port=5002)
```

## Cloudflare Tunnel Setup

To expose via Cloudflare Tunnel:

```yaml
# ~/.cloudflared/config.yml
tunnel: your-tunnel-name
ingress:
  - hostname: ssh.safalpanta.com
    service: http://localhost:5002
```

## Deployment with Gunicorn

```bash
pip install gunicorn

gunicorn -w 2 -b 0.0.0.0:5002 "app:app"
```

### Systemd Service

Create `/etc/systemd/system/ssh-terminal.service`:

```ini
[Unit]
Description=SSH Terminal Web App
After=network.target

[Service]
Type=simple
User=saf
WorkingDirectory=/var/www/safalpanta.com/ssh-terminal
ExecStart=/var/www/safalpanta.com/ssh-terminal/venv/bin/python app.py
Restart=always

[Install]
WantedBy=multi-user.target
```

## Security Notes

> ⚠️ **Important**: This is a development/demo implementation.

For production use:

1. **Use HTTPS** - Always serve over HTTPS
2. **Strong Authentication** - Use environment variables for credentials
3. **Rate Limiting** - Add rate limiting to prevent brute force
4. **Session Timeout** - Implement automatic session expiration
5. **IP Whitelisting** - Restrict access to known IPs
6. **Two-Factor Auth** - Consider adding 2FA

## Tech Stack

- **Backend:** Flask, Flask-SocketIO, paramiko
- **Frontend:** xterm.js, Socket.IO client, vanilla JavaScript
- **Styling:** Custom CSS with modern design system

## File Structure

```
ssh-terminal/
├── app.py                 # Flask app & WebSocket handlers
├── requirements.txt       # Python dependencies
├── README.md             # This file
├── static/
│   ├── css/
│   │   └── style.css     # Main stylesheet
│   └── js/
│       └── terminal.js   # Terminal logic
└── templates/
    ├── login.html        # Login page
    └── terminal.html     # Terminal interface
```

## Troubleshooting

### "Connection refused"
- Make sure SSH server is running: `sudo systemctl status sshd`

### "Permission denied"
- Check SSH credentials
- Verify SSH key permissions if using keys

### Terminal not rendering
- Check browser console for errors
- Ensure JavaScript is enabled
- Clear browser cache

## License

MIT License - feel free to use and modify.

## Author

Safal Panta - [safalpanta.com](https://safalpanta.com)
