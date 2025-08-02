from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    telefone = db.Column(db.String(20), nullable=True)
    tipo = db.Column(db.String(20), nullable=False)  # 'cliente', 'barbeiro', 'admin'
    senha = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Campos específicos para barbeiros
    nome_barbearia = db.Column(db.String(100), nullable=True)
    endereco = db.Column(db.String(255), nullable=True)
    whatsapp = db.Column(db.String(20), nullable=True)
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)
    foto_perfil = db.Column(db.String(255), nullable=True)
    foto_capa = db.Column(db.String(255), nullable=True)
    ativo = db.Column(db.Boolean, default=True)

    def __repr__(self):
        return f'<User {self.nome}>'

    def to_dict(self):
        return {
            'id': self.id,
            'nome': self.nome,
            'email': self.email,
            'telefone': self.telefone,
            'tipo': self.tipo,
            'nome_barbearia': self.nome_barbearia,
            'endereco': self.endereco,
            'whatsapp': self.whatsapp,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'foto_perfil': self.foto_perfil,
            'foto_capa': self.foto_capa,
            'ativo': self.ativo,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Corte(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    barbeiro_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    nome_corte = db.Column(db.String(100), nullable=False)
    valor = db.Column(db.Float, nullable=False)
    ativo = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    barbeiro = db.relationship('User', backref=db.backref('cortes', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'barbeiro_id': self.barbeiro_id,
            'nome_corte': self.nome_corte,
            'valor': self.valor,
            'ativo': self.ativo,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Agendamento(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    cliente_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    barbeiro_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    corte_id = db.Column(db.Integer, db.ForeignKey('corte.id'), nullable=False)
    data = db.Column(db.Date, nullable=False)
    hora = db.Column(db.Time, nullable=False)
    status = db.Column(db.String(20), default='agendado')  # 'agendado', 'concluido', 'cancelado'
    nome_cliente = db.Column(db.String(100), nullable=False)
    telefone_cliente = db.Column(db.String(20), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    cliente = db.relationship('User', foreign_keys=[cliente_id], backref=db.backref('agendamentos_cliente', lazy=True))
    barbeiro = db.relationship('User', foreign_keys=[barbeiro_id], backref=db.backref('agendamentos_barbeiro', lazy=True))
    corte = db.relationship('Corte', backref=db.backref('agendamentos', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'cliente_id': self.cliente_id,
            'barbeiro_id': self.barbeiro_id,
            'corte_id': self.corte_id,
            'data': self.data.isoformat() if self.data else None,
            'hora': self.hora.isoformat() if self.hora else None,
            'status': self.status,
            'nome_cliente': self.nome_cliente,
            'telefone_cliente': self.telefone_cliente,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'corte': self.corte.to_dict() if self.corte else None,
            'barbeiro': self.barbeiro.to_dict() if self.barbeiro else None
        }

class HorarioDisponivel(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    barbeiro_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    dia_semana = db.Column(db.Integer, nullable=False)  # 0=Segunda, 1=Terça, ..., 6=Domingo
    hora_inicio = db.Column(db.Time, nullable=False)
    hora_fim = db.Column(db.Time, nullable=False)
    ativo = db.Column(db.Boolean, default=True)
    
    barbeiro = db.relationship('User', backref=db.backref('horarios_disponiveis', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'barbeiro_id': self.barbeiro_id,
            'dia_semana': self.dia_semana,
            'hora_inicio': self.hora_inicio.isoformat() if self.hora_inicio else None,
            'hora_fim': self.hora_fim.isoformat() if self.hora_fim else None,
            'ativo': self.ativo
        }
