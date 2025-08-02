import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  MapPin, 
  Phone, 
  Star, 
  Calendar, 
  Scissors, 
  LogOut, 
  Search,
  Clock,
  User
} from 'lucide-react'

export default function ClientDashboard({ user, onLogout }) {
  const [barbeiros, setBarbeiros] = useState([])
  const [agendamentos, setAgendamentos] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBarbeiro, setSelectedBarbeiro] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBarbeiros()
    fetchAgendamentos()
  }, [])

  const fetchBarbeiros = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/barbeiros')
      const data = await response.json()
      setBarbeiros(data)
    } catch (error) {
      console.error('Erro ao buscar barbeiros:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAgendamentos = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/clientes/${user.id}/agendamentos`)
      const data = await response.json()
      setAgendamentos(data)
    } catch (error) {
      console.error('Erro ao buscar agendamentos:', error)
    }
  }

  const filteredBarbeiros = barbeiros.filter(barbeiro =>
    barbeiro.nome_barbearia?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    barbeiro.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    barbeiro.endereco?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const formatTime = (timeString) => {
    return timeString?.slice(0, 5) || ''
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
              <h1 className="text-xl font-bold text-gold">BarberTime</h1>
              <p className="text-sm text-muted-foreground">Olá, {user.nome}!</p>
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

      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Meus Agendamentos */}
        {agendamentos.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-gold mb-4">Meus Agendamentos</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {agendamentos.slice(0, 3).map((agendamento) => (
                <Card key={agendamento.id} className="card-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{agendamento.barbeiro?.nome_barbearia}</CardTitle>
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
                        <User className="w-4 h-4 mr-2" />
                        {agendamento.barbeiro?.nome}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Buscar Barbearias */}
        <section>
          <h2 className="text-2xl font-bold text-gold mb-4">Encontrar Barbearias</h2>
          
          {/* Barra de Pesquisa */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome da barbearia, barbeiro ou bairro..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Lista de Barbearias */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBarbeiros.map((barbeiro) => (
              <Card key={barbeiro.id} className="card-shadow hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  {barbeiro.foto_capa && (
                    <div className="w-full h-32 bg-muted rounded-lg mb-3 overflow-hidden">
                      <img 
                        src={barbeiro.foto_capa} 
                        alt={barbeiro.nome_barbearia}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-start space-x-3">
                    {barbeiro.foto_perfil ? (
                      <img 
                        src={barbeiro.foto_perfil} 
                        alt={barbeiro.nome}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                        <Scissors className="w-6 h-6 text-primary-foreground" />
                      </div>
                    )}
                    <div className="flex-1">
                      <CardTitle className="text-lg">{barbeiro.nome_barbearia}</CardTitle>
                      <CardDescription>{barbeiro.nome}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {barbeiro.endereco && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4 mr-2" />
                        {barbeiro.endereco}
                      </div>
                    )}
                    
                    {barbeiro.whatsapp && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Phone className="w-4 h-4 mr-2" />
                        {barbeiro.whatsapp}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-3">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500 mr-1" />
                        <span className="text-sm text-muted-foreground">4.8</span>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => setSelectedBarbeiro(barbeiro)}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground"
                      >
                        Ver Perfil
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredBarbeiros.length === 0 && (
            <div className="text-center py-12">
              <Scissors className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchTerm ? 'Nenhuma barbearia encontrada' : 'Nenhuma barbearia cadastrada'}
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Modal do Perfil do Barbeiro */}
      {selectedBarbeiro && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl text-gold">
                  {selectedBarbeiro.nome_barbearia}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedBarbeiro(null)}
                >
                  ✕
                </Button>
              </div>
              <CardDescription>{selectedBarbeiro.nome}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {selectedBarbeiro.foto_capa && (
                  <img 
                    src={selectedBarbeiro.foto_capa} 
                    alt={selectedBarbeiro.nome_barbearia}
                    className="w-full h-48 object-cover rounded-lg"
                  />
                )}
                
                <div className="grid gap-3">
                  {selectedBarbeiro.endereco && (
                    <div className="flex items-center">
                      <MapPin className="w-5 h-5 mr-3 text-primary" />
                      <span>{selectedBarbeiro.endereco}</span>
                    </div>
                  )}
                  
                  {selectedBarbeiro.whatsapp && (
                    <div className="flex items-center">
                      <Phone className="w-5 h-5 mr-3 text-primary" />
                      <span>{selectedBarbeiro.whatsapp}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                    onClick={() => {
                      // Implementar agendamento
                      alert('Funcionalidade de agendamento será implementada')
                    }}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Agendar Corte
                  </Button>
                  
                  {selectedBarbeiro.whatsapp && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        window.open(`https://wa.me/${selectedBarbeiro.whatsapp.replace(/\D/g, '')}`, '_blank')
                      }}
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      WhatsApp
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

