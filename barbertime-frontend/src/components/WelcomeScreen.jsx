import { Button } from '@/components/ui/button.jsx'
import { Scissors } from 'lucide-react'

export default function WelcomeScreen({ onUserTypeSelect }) {
  return (
    <div className="min-h-screen barber-gradient flex flex-col items-center justify-center p-6">
      <div className="text-center space-y-8 max-w-md w-full">
        {/* Logo e Nome do App */}
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="bg-primary rounded-full p-6 card-shadow">
              <Scissors className="w-16 h-16 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gold">BarberTime</h1>
          <p className="text-muted-foreground text-lg">
            Agendamento de cortes em Brejo-MA
          </p>
        </div>

        {/* Botões de Seleção */}
        <div className="space-y-4">
          <Button
            onClick={() => onUserTypeSelect('cliente')}
            className="w-full h-14 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Sou Cliente
          </Button>
          
          <Button
            onClick={() => onUserTypeSelect('barbeiro')}
            variant="outline"
            className="w-full h-14 text-lg font-semibold border-primary text-primary hover:bg-primary hover:text-primary-foreground"
          >
            Sou Barbeiro
          </Button>
        </div>

        {/* Texto adicional */}
        <p className="text-sm text-muted-foreground">
          Encontre as melhores barbearias ou gerencie seus agendamentos
        </p>
      </div>
    </div>
  )
}

