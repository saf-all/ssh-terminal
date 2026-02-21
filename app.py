from flask import Flask, render_template, request
from flask_socketio import SocketIO, emit
from flask_login import LoginManager, UserMixin, login_user, login_required, current_user, logout_user
from werkzeug.security import check_password_hash
import paramiko
import threading

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
socketio = SocketIO(app, cors_allowed_origins="*")
login_manager = LoginManager(app)
login_manager.login_view = 'login'

class User(UserMixin):
    def __init__(self, id):
        self.id = id

@login_manager.user_loader
def load_user(user_id):
    return User(user_id)

ssh_clients = {}

@app.route('/')
@login_required
def terminal():
    return render_template('terminal.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        if username == 'saf-admin' and password == 'ImdesireD$27':
            user = User('admin')
            login_user(user)
            return render_template('terminal.html')
    return render_template('login.html')

@app.route('/logout')
def logout():
    logout_user()
    return render_template('login.html')

@socketio.on('connect')
def handle_connect():
    if current_user.is_authenticated:
        ssh_clients[current_user.id] = {'client': None, 'channel': None}

@socketio.on('ssh_connect')
def handle_ssh_connect(data):
    try:
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect('localhost', username=data['username'], password=data['password'])
        channel = client.invoke_shell()
        ssh_clients[current_user.id] = {'client': client, 'channel': channel}
        
        def read_output():
            while channel and not channel.closed:
                if channel.recv_ready():
                    output = channel.recv(1024).decode('utf-8', errors='ignore')
                    socketio.emit('output', {'data': output})
        
        threading.Thread(target=read_output, daemon=True).start()
        emit('connected', {'status': 'success'})
    except Exception as e:
        emit('connected', {'status': 'error', 'message': str(e)})

@socketio.on('input')
def handle_input(data):
    if current_user.id in ssh_clients:
        channel = ssh_clients[current_user.id]['channel']
        if channel:
            channel.send(data['data'])

@socketio.on('disconnect')
def handle_disconnect():
    if current_user.is_authenticated and current_user.id in ssh_clients:
        client = ssh_clients[current_user.id]['client']
        if client:
            client.close()
        del ssh_clients[current_user.id]

if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5002, debug=True)
