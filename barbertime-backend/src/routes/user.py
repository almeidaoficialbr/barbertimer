from flask import Blueprint, jsonify, request
from werkzeug.security import generate_password_hash, check_password_hash
from src.models.user import User, Corte, Agendamento, HorarioDisponivel, db
from datetime import datetime, date, time
import jwt
import os

user_bp = Blueprint('user', __name__)

# Configuração JWT
JWT_SECRET = os.environ.get('JWT_SECRET', 'barbertime-secret-key')

def generate_token(user_id):
    payload = {
        'user_id': user_id,
        'exp': datetime.utcnow().timestamp() + 86400  # 24 horas
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def verify_token(token):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        return payload['user_id']
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

# Rotas de Autenticação
@user_bp.route('/auth/register', methods=['POST'])
def register():
    data = request.json
    
    # Verificar se o email já existe
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email já cadastrado'}), 400
    
    # Hash da senha
    senha_hash = generate_password_hash(data['senha'])
    
    # Criar usuário
    user = User(
        nome=data['nome'],
        email=data['email'],
        telefone=data.get('telefone'),
        tipo=data['tipo'],
        senha=senha_hash,
        nome_barbearia=data.get('nome_barbearia'),
        endereco=data.get('endereco'),
        whatsapp=data.get('whatsapp'),
        latitude=data.get('latitude'),
        longitude=data.get('longitude')
    )
    
    db.session.add(user)
    db.session.commit()
    
    token = generate_token(user.id)
    
    return jsonify({
        'user': user.to_dict(),
        'token': token
    }), 201

@user_bp.route('/auth/login', methods=['POST'])
def login():
    data = request.json
    
    user = User.query.filter_by(email=data['email']).first()
    
    if not user or not check_password_hash(user.senha, data['senha']):
        return jsonify({'error': 'Credenciais inválidas'}), 401
    
    if not user.ativo:
        return jsonify({'error': 'Conta desativada'}), 401
    
    token = generate_token(user.id)
    
    return jsonify({
        'user': user.to_dict(),
        'token': token
    })

# Rotas de Usuários
@user_bp.route('/users', methods=['GET'])
def get_users():
    users = User.query.all()
    return jsonify([user.to_dict() for user in users])

@user_bp.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict())

@user_bp.route('/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.json
    
    user.nome = data.get('nome', user.nome)
    user.telefone = data.get('telefone', user.telefone)
    user.nome_barbearia = data.get('nome_barbearia', user.nome_barbearia)
    user.endereco = data.get('endereco', user.endereco)
    user.whatsapp = data.get('whatsapp', user.whatsapp)
    user.latitude = data.get('latitude', user.latitude)
    user.longitude = data.get('longitude', user.longitude)
    user.foto_perfil = data.get('foto_perfil', user.foto_perfil)
    user.foto_capa = data.get('foto_capa', user.foto_capa)
    
    db.session.commit()
    return jsonify(user.to_dict())

@user_bp.route('/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return '', 204

# Rotas de Barbeiros
@user_bp.route('/barbeiros', methods=['GET'])
def get_barbeiros():
    barbeiros = User.query.filter_by(tipo='barbeiro', ativo=True).all()
    return jsonify([barbeiro.to_dict() for barbeiro in barbeiros])

@user_bp.route('/barbeiros/<int:barbeiro_id>/cortes', methods=['GET'])
def get_cortes_barbeiro(barbeiro_id):
    cortes = Corte.query.filter_by(barbeiro_id=barbeiro_id, ativo=True).all()
    return jsonify([corte.to_dict() for corte in cortes])

@user_bp.route('/barbeiros/<int:barbeiro_id>/horarios', methods=['GET'])
def get_horarios_barbeiro(barbeiro_id):
    horarios = HorarioDisponivel.query.filter_by(barbeiro_id=barbeiro_id, ativo=True).all()
    return jsonify([horario.to_dict() for horario in horarios])

# Rotas de Cortes
@user_bp.route('/cortes', methods=['POST'])
def create_corte():
    data = request.json
    
    corte = Corte(
        barbeiro_id=data['barbeiro_id'],
        nome_corte=data['nome_corte'],
        valor=data['valor']
    )
    
    db.session.add(corte)
    db.session.commit()
    
    return jsonify(corte.to_dict()), 201

@user_bp.route('/cortes/<int:corte_id>', methods=['PUT'])
def update_corte(corte_id):
    corte = Corte.query.get_or_404(corte_id)
    data = request.json
    
    corte.nome_corte = data.get('nome_corte', corte.nome_corte)
    corte.valor = data.get('valor', corte.valor)
    corte.ativo = data.get('ativo', corte.ativo)
    
    db.session.commit()
    return jsonify(corte.to_dict())

@user_bp.route('/cortes/<int:corte_id>', methods=['DELETE'])
def delete_corte(corte_id):
    corte = Corte.query.get_or_404(corte_id)
    corte.ativo = False
    db.session.commit()
    return '', 204

# Rotas de Agendamentos
@user_bp.route('/agendamentos', methods=['POST'])
def create_agendamento():
    data = request.json
    
    # Converter strings para objetos date e time
    data_agendamento = datetime.strptime(data['data'], '%Y-%m-%d').date()
    hora_agendamento = datetime.strptime(data['hora'], '%H:%M').time()
    
    agendamento = Agendamento(
        cliente_id=data.get('cliente_id'),
        barbeiro_id=data['barbeiro_id'],
        corte_id=data['corte_id'],
        data=data_agendamento,
        hora=hora_agendamento,
        nome_cliente=data['nome_cliente'],
        telefone_cliente=data['telefone_cliente']
    )
    
    db.session.add(agendamento)
    db.session.commit()
    
    return jsonify(agendamento.to_dict()), 201

@user_bp.route('/agendamentos/<int:agendamento_id>', methods=['PUT'])
def update_agendamento(agendamento_id):
    agendamento = Agendamento.query.get_or_404(agendamento_id)
    data = request.json
    
    if 'status' in data:
        agendamento.status = data['status']
    
    db.session.commit()
    return jsonify(agendamento.to_dict())

@user_bp.route('/barbeiros/<int:barbeiro_id>/agendamentos', methods=['GET'])
def get_agendamentos_barbeiro(barbeiro_id):
    data_param = request.args.get('data')
    
    query = Agendamento.query.filter_by(barbeiro_id=barbeiro_id)
    
    if data_param:
        data_filtro = datetime.strptime(data_param, '%Y-%m-%d').date()
        query = query.filter_by(data=data_filtro)
    
    agendamentos = query.all()
    return jsonify([agendamento.to_dict() for agendamento in agendamentos])

@user_bp.route('/clientes/<int:cliente_id>/agendamentos', methods=['GET'])
def get_agendamentos_cliente(cliente_id):
    agendamentos = Agendamento.query.filter_by(cliente_id=cliente_id).all()
    return jsonify([agendamento.to_dict() for agendamento in agendamentos])

# Rotas de Horários Disponíveis
@user_bp.route('/horarios', methods=['POST'])
def create_horario():
    data = request.json
    
    hora_inicio = datetime.strptime(data['hora_inicio'], '%H:%M').time()
    hora_fim = datetime.strptime(data['hora_fim'], '%H:%M').time()
    
    horario = HorarioDisponivel(
        barbeiro_id=data['barbeiro_id'],
        dia_semana=data['dia_semana'],
        hora_inicio=hora_inicio,
        hora_fim=hora_fim
    )
    
    db.session.add(horario)
    db.session.commit()
    
    return jsonify(horario.to_dict()), 201

@user_bp.route('/horarios/<int:horario_id>', methods=['PUT'])
def update_horario(horario_id):
    horario = HorarioDisponivel.query.get_or_404(horario_id)
    data = request.json
    
    if 'hora_inicio' in data:
        horario.hora_inicio = datetime.strptime(data['hora_inicio'], '%H:%M').time()
    if 'hora_fim' in data:
        horario.hora_fim = datetime.strptime(data['hora_fim'], '%H:%M').time()
    if 'ativo' in data:
        horario.ativo = data['ativo']
    
    db.session.commit()
    return jsonify(horario.to_dict())

@user_bp.route('/horarios/<int:horario_id>', methods=['DELETE'])
def delete_horario(horario_id):
    horario = HorarioDisponivel.query.get_or_404(horario_id)
    horario.ativo = False
    db.session.commit()
    return '', 204
