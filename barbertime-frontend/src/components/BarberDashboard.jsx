import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  Scissors, 
  LogOut, 
  Plus, 
  Calendar, 
  Clock, 
  User, 
  DollarSign,
  Edit,
  Trash2,
  MapPin,
  Phone
} from 'lucide-react'

export default function BarberDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('agendamentos')
  const [agendamentos, setAgendamentos] = useState([])
  const [cortes, setCortes] = useState([])
  const [horarios, setHorarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCorteForm, setShowCorteForm] = useState(false)
  const [showHorarioForm, setShowHorarioForm] = useState(false)
  const [novoCorte, setNovoCorte] = useState({ nome_corte: '', valor: '' })
  const [novoHorario, setNovoHorario] = useState({ dia_semana: '', hora_inicio: '', hora_fim: '' })

  const diasSemana = [
    { value: 0, label: 'Segunda-feira' },
    { value: 1, label: 'Terça-feira' },
    { value: 2, label: 'Quarta-feira' },
    { value: 3, label: 'Quinta-feira' },
    { value: 4, label: 'Sexta-feira' },
    { value: 5, label: 'Sábado' },
    { value: 6, label: 'Domingo' }
  ]

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      await Promise.all([
        fetchAgendamentos(),
        fetchCortes(),
        fetchHorarios()
      ])
    } catch (error) {
      console.error('Erro ao buscar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAgendamentos = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/barbeiros/${user.id}/agendamentos`)
      const data = await response.json()
      setAgendamentos(data)
    } catch (error) {
      console.error('Erro ao buscar agendamentos:', error)
    }
  }

  const fetchCortes = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/barbeiros/${user.id}/cortes`)
      const data = await response.json()
      setCortes(data)
    } catch (error) {
      console.error('Erro ao buscar cortes:', error)
    }
  }

  const fetchHorarios = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/barbeiros/${user.id}/horarios`)
      const data = await response.json()
      setHorarios(data)
    } catch (error) {
      console.error('Erro ao buscar horários:', error)
    }
  }

  const handleCreateCorte = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('http://localhost:5000/api/cortes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...novoCorte,
          barbeiro_id: user.id,
          valor: parseFloat(novoCorte.valor)
        }),
      })

      if (response.ok) {
        setNovoCorte({ nome_corte: '', valor: '' })
        setShowCorteForm(false)
        fetchCortes()
      } else {
        alert('Erro ao criar corte')
      }
    } catch (error) {
      console.error('Erro:', error)
      alert('Erro de conexão')
    }
  }

  const handleCreateHorario = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('http://localhost:5000/api/horarios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...novoHorario,
          barbeiro_id: user.id,
          dia_semana: parseInt(novoHorario.dia_semana)
        }),
      })

      if (response.ok) {
        setNovoHorario({ dia_semana: '', hora_inicio: '', hora_fim: '' })
        setShowHorarioForm(false)
        fetchHorarios()
      } else {
        alert('Erro ao criar horário')
      }
    } catch (error) {
      console.error('Erro:', error)
      alert('Erro de conexão')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const formatTime = (timeString) => {
    return timeString?.slice(0, 5) || ''
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  if (loading) {
    return (
      <div className="min-h-screen barber-gradient flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen barber-gradient">
      {/* Header */}
      <div className="bg-card border-b border-border p-4">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="bg-primary rounded-full p-2">
              <Scissors className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gold">{user.nome_barbearia}</h1>
              <p className="text-sm text-muted-foreground">Barbeiro: {user.nome}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onLogout}
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-8 bg-muted p-1 rounded-lg">
          {[
            { id: 'agendamentos', label: 'Agendamentos', icon: Calendar },
            { id: 'cortes', label: 'Meus Cortes', icon: Scissors },
            { id: 'horarios', label: 'Horários', icon: Clock },
            { id: 'perfil', label: 'Perfil', icon: User }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'default' : 'ghost'}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 ${activeTab === tab.id ? 'bg-primary text-primary-foreground' : ''}`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </Button>
            )
          })}
        </div>

        {/* Content */}
        {activeTab === 'agendamentos' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gold">Agendamentos</h2>
            </div>

            {agendamentos.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum agendamento encontrado</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {agendamentos.map((agendamento) => (
                  <Card key={agendamento.id} className="card-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{agendamento.nome_cliente}</CardTitle>
                        <Badge variant={agendamento.status === 'agendado' ? 'default' : 'secondary'}>
                          {agendamento.status}
                        </Badge>
                      </div>
                      <CardDescription>{agendamento.corte?.nome_corte}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center text-muted-foreground">
                          <Calendar className="w-4 h-4 mr-2" />
                          {formatDate(agendamento.data)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="w-4 h-4 mr-2" />
                          {formatTime(agendamento.hora)}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Phone className="w-4 h-4 mr-2" />
                          {agendamento.telefone_cliente}
                        </div>
                        <div className="flex items-center text-primary font-semibold">
                          <DollarSign className="w-4 h-4 mr-2" />
                          {formatCurrency(agendamento.corte?.valor || 0)}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'cortes' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gold">Meus Cortes</h2>
              <Button
                onClick={() => setShowCorteForm(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Corte
              </Button>
            </div>

            {showCorteForm && (
              <Card className="mb-6 card-shadow">
                <CardHeader>
                  <CardTitle>Novo Corte</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateCorte} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Nome do Corte</label>
                      <Input
                        value={novoCorte.nome_corte}
                        onChange={(e) => setNovoCorte({...novoCorte, nome_corte: e.target.value})}
                        placeholder="Ex: Corte Masculino"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Valor (R$)</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={novoCorte.valor}
                        onChange={(e) => setNovoCorte({...novoCorte, valor: e.target.value})}
                        placeholder="25.00"
                        required
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                        Salvar
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setShowCorteForm(false)}>
                        Cancelar
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {cortes.map((corte) => (
                <Card key={corte.id} className="card-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{corte.nome_corte}</CardTitle>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(corte.valor)}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {cortes.length === 0 && !showCorteForm && (
              <div className="text-center py-12">
                <Scissors className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum corte cadastrado</p>
                <p className="text-sm text-muted-foreground">Adicione seus serviços para começar a receber agendamentos</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'horarios' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gold">Horários Disponíveis</h2>
              <Button
                onClick={() => setShowHorarioForm(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Horário
              </Button>
            </div>

            {showHorarioForm && (
              <Card className="mb-6 card-shadow">
                <CardHeader>
                  <CardTitle>Novo Horário</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateHorario} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Dia da Semana</label>
                      <select
                        value={novoHorario.dia_semana}
                        onChange={(e) => setNovoHorario({...novoHorario, dia_semana: e.target.value})}
                        className="w-full p-2 border border-border rounded-md bg-background"
                        required
                      >
                        <option value="">Selecione o dia</option>
                        {diasSemana.map((dia) => (
                          <option key={dia.value} value={dia.value}>
                            {dia.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Hora Início</label>
                        <Input
                          type="time"
                          value={novoHorario.hora_inicio}
                          onChange={(e) => setNovoHorario({...novoHorario, hora_inicio: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Hora Fim</label>
                        <Input
                          type="time"
                          value={novoHorario.hora_fim}
                          onChange={(e) => setNovoHorario({...novoHorario, hora_fim: e.target.value})}
                          required
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                        Salvar
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setShowHorarioForm(false)}>
                        Cancelar
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {horarios.map((horario) => (
                <Card key={horario.id} className="card-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {diasSemana.find(d => d.value === horario.dia_semana)?.label}
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-muted-foreground">
                      <Clock className="w-4 h-4 mr-2" />
                      {formatTime(horario.hora_inicio)} - {formatTime(horario.hora_fim)}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {horarios.length === 0 && !showHorarioForm && (
              <div className="text-center py-12">
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum horário cadastrado</p>
                <p className="text-sm text-muted-foreground">Configure seus horários de funcionamento</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'perfil' && (
          <div>
            <h2 className="text-2xl font-bold text-gold mb-6">Perfil da Barbearia</h2>
            
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Informações da Barbearia</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Nome da Barbearia</label>
                    <Input value={user.nome_barbearia || ''} readOnly />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Nome do Barbeiro</label>
                    <Input value={user.nome || ''} readOnly />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input value={user.email || ''} readOnly />
                  </div>
                  <div>
                    <label className="text-sm font-medium">WhatsApp</label>
                    <Input value={user.whatsapp || ''} readOnly />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium">Endereço</label>
                    <Input value={user.endereco || ''} readOnly />
                  </div>
                </div>
                
                <div className="pt-4">
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Edit className="w-4 h-4 mr-2" />
                    Editar Perfil
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

