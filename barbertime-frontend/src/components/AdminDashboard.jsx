import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  Shield, 
  LogOut, 
  Users, 
  Scissors, 
  Calendar, 
  DollarSign,
  TrendingUp,
  MapPin,
  Phone,
  Mail,
  Building,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Search
} from 'lucide-react'

export default function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState({
    totalBarbeiros: 0,
    totalClientes: 0,
    totalAgendamentos: 0,
    receitaTotal: 0
  })
  const [barbeiros, setBarbeiros] = useState([])
  const [clientes, setClientes] = useState([])
  const [agendamentos, setAgendamentos] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      await Promise.all([
        fetchStats(),
        fetchBarbeiros(),
        fetchClientes(),
        fetchAgendamentos()
      ])
    } catch (error) {
      console.error('Erro ao buscar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error)
    }
  }

  const fetchBarbeiros = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/barbeiros')
      const data = await response.json()
      setBarbeiros(data)
    } catch (error) {
      console.error('Erro ao buscar barbeiros:', error)
    }
  }

  const fetchClientes = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/clientes')
      const data = await response.json()
      setClientes(data)
    } catch (error) {
      console.error('Erro ao buscar clientes:', error)
    }
  }

  const fetchAgendamentos = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/agendamentos')
      const data = await response.json()
      setAgendamentos(data)
    } catch (error) {
      console.error('Erro ao buscar agendamentos:', error)
    }
  }

  const toggleUserStatus = async (userId, userType, currentStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}/toggle-status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ativo: !currentStatus }),
      })

      if (response.ok) {
        if (userType === 'barbeiro') {
          fetchBarbeiros()
        } else {
          fetchClientes()
        }
        fetchStats()
      } else {
        alert('Erro ao alterar status do usuário')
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

  const filteredBarbeiros = barbeiros.filter(barbeiro =>
    barbeiro.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    barbeiro.nome_barbearia?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    barbeiro.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredClientes = clientes.filter(cliente =>
    cliente.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.telefone?.includes(searchTerm)
  )

  const filteredAgendamentos = agendamentos.filter(agendamento =>
    agendamento.nome_cliente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agendamento.nome_barbeiro?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agendamento.nome_barbearia?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen barber-gradient flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-foreground">Carregando painel administrativo...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen barber-gradient">
      {/* Header */}
      <div className="bg-card border-b border-border p-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="bg-primary rounded-full p-2">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gold">Painel Administrativo</h1>
              <p className="text-sm text-muted-foreground">Administrador: {user.nome}</p>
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

      <div className="max-w-7xl mx-auto p-6">
        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-8 bg-muted p-1 rounded-lg">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
            { id: 'barbeiros', label: 'Barbeiros', icon: Scissors },
            { id: 'clientes', label: 'Clientes', icon: Users },
            { id: 'agendamentos', label: 'Agendamentos', icon: Calendar }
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
        {activeTab === 'dashboard' && (
          <div>
            <h2 className="text-2xl font-bold text-gold mb-6">Visão Geral</h2>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="card-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Barbeiros</CardTitle>
                  <Scissors className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{stats.totalBarbeiros}</div>
                  <p className="text-xs text-muted-foreground">Barbearias cadastradas</p>
                </CardContent>
              </Card>

              <Card className="card-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Clientes</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{stats.totalClientes}</div>
                  <p className="text-xs text-muted-foreground">Usuários registrados</p>
                </CardContent>
              </Card>

              <Card className="card-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Agendamentos</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{stats.totalAgendamentos}</div>
                  <p className="text-xs text-muted-foreground">Total de agendamentos</p>
                </CardContent>
              </Card>

              <Card className="card-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{formatCurrency(stats.receitaTotal)}</div>
                  <p className="text-xs text-muted-foreground">Valor total dos agendamentos</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Atividade Recente</CardTitle>
                <CardDescription>Últimos agendamentos realizados</CardDescription>
              </CardHeader>
              <CardContent>
                {agendamentos.slice(0, 5).map((agendamento) => (
                  <div key={agendamento.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div className="flex items-center space-x-3">
                      <div className="bg-primary/10 rounded-full p-2">
                        <Calendar className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{agendamento.nome_cliente}</p>
                        <p className="text-sm text-muted-foreground">
                          {agendamento.nome_barbearia} - {formatDate(agendamento.data)}
                        </p>
                      </div>
                    </div>
                    <Badge variant={agendamento.status === 'agendado' ? 'default' : 'secondary'}>
                      {agendamento.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'barbeiros' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gold">Gestão de Barbeiros</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar barbeiros..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-6">
              {filteredBarbeiros.map((barbeiro) => (
                <Card key={barbeiro.id} className="card-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="bg-primary/10 rounded-full p-2">
                          <Building className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{barbeiro.nome_barbearia}</CardTitle>
                          <CardDescription>Barbeiro: {barbeiro.nome}</CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={barbeiro.ativo ? 'default' : 'secondary'}>
                          {barbeiro.ativo ? 'Ativo' : 'Inativo'}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleUserStatus(barbeiro.id, 'barbeiro', barbeiro.ativo)}
                        >
                          {barbeiro.ativo ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center text-muted-foreground">
                        <Mail className="w-4 h-4 mr-2" />
                        {barbeiro.email}
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <Phone className="w-4 h-4 mr-2" />
                        {barbeiro.whatsapp}
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <MapPin className="w-4 h-4 mr-2" />
                        {barbeiro.endereco}
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-sm text-muted-foreground">
                        Cadastrado em: {formatDate(barbeiro.created_at)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredBarbeiros.length === 0 && (
              <div className="text-center py-12">
                <Scissors className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum barbeiro encontrado</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'clientes' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gold">Gestão de Clientes</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar clientes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredClientes.map((cliente) => (
                <Card key={cliente.id} className="card-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="bg-primary/10 rounded-full p-2">
                          <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{cliente.nome}</CardTitle>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={cliente.ativo ? 'default' : 'secondary'}>
                          {cliente.ativo ? 'Ativo' : 'Inativo'}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleUserStatus(cliente.id, 'cliente', cliente.ativo)}
                        >
                          {cliente.ativo ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center text-muted-foreground">
                        <Mail className="w-4 h-4 mr-2" />
                        {cliente.email}
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <Phone className="w-4 h-4 mr-2" />
                        {cliente.telefone}
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-sm text-muted-foreground">
                        Cadastrado em: {formatDate(cliente.created_at)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredClientes.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum cliente encontrado</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'agendamentos' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gold">Gestão de Agendamentos</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar agendamentos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredAgendamentos.map((agendamento) => (
                <Card key={agendamento.id} className="card-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{agendamento.nome_cliente}</CardTitle>
                      <Badge variant={agendamento.status === 'agendado' ? 'default' : 'secondary'}>
                        {agendamento.status}
                      </Badge>
                    </div>
                    <CardDescription>{agendamento.nome_barbearia}</CardDescription>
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
                        {formatCurrency(agendamento.valor || 0)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredAgendamentos.length === 0 && (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum agendamento encontrado</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

