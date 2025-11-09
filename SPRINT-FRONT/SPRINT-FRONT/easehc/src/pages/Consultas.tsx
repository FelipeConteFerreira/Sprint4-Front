import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { apiService } from '../services/api'
import type { Consulta } from '../types'

export default function Consultas() {
  const [consultas, setConsultas] = useState<Consulta[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking')

  useEffect(() => {
    const carregarConsultas = async () => {
      setConnectionStatus('checking')
      try {
        const response = await apiService.listarConsultas()
        if (response.data !== null) {
          setConsultas(response.data || [])
          setConnectionStatus('connected')
          if (response.message) {
            setError(null) // Limpa erro se conseguiu conectar
          }
        } else {
          setError(response.message || 'Erro ao carregar consultas')
          setConnectionStatus('disconnected')
        }
      } catch (err: any) {
        setError(err.message || 'Erro ao conectar com o servidor')
        setConnectionStatus('disconnected')
      } finally {
        setLoading(false)
      }
    }

    carregarConsultas()
  }, [])

  const formatarDataHora = (dataHora: string) => {
    const date = new Date(dataHora)
    return {
      data: date.toLocaleDateString('pt-BR'),
      hora: date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Agendada':
        return 'bg-blue-500/20 text-blue-200 border-blue-500/50'
      case 'Cancelada':
        return 'bg-red-500/20 text-red-200 border-red-500/50'
      case 'Realizada':
        return 'bg-green-500/20 text-green-200 border-green-500/50'
      default:
        return 'bg-gray-500/20 text-gray-200 border-gray-500/50'
    }
  }

  return (
    <section className="py-12 px-4 max-w-6xl mx-auto min-h-screen">
      <div className="text-right mb-6">
        <Link to="/" className="inline-block px-4 py-2 border border-white bg-transparent text-white rounded-lg hover:bg-white/10 transition-colors mr-9">
          Voltar
        </Link>
      </div>

      <div className="text-center mb-10">
        <h2 className="text-4xl font-bold text-white mb-4">Consultas</h2>
        <p className="text-white/80 text-lg mb-4">Gerencie suas consultas médicas.</p>
        
        {/* Indicador de Status de Conexão */}
        <div className="flex items-center justify-center gap-4 mb-4">
          {connectionStatus === 'checking' && (
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 border border-blue-500/50 rounded-lg">
              <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
              <span className="text-blue-200 text-sm">Verificando conexão...</span>
            </div>
          )}
          {connectionStatus === 'connected' && (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/50 rounded-lg">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <span className="text-green-200 text-sm">✅ Backend conectado</span>
            </div>
          )}
          {connectionStatus === 'disconnected' && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-lg">
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
              <span className="text-red-200 text-sm">❌ Backend desconectado</span>
            </div>
          )}
        
        </div>
      </div>

      {/* Ações rápidas */}
      <div className="grid gap-6 md:grid-cols-3 mb-10">
        <Link to="/contact" className="block bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-colors">
          <h3 className="text-2xl font-semibold text-white mb-2">Agendar Consulta</h3>
          <p className="text-white/70">Marque uma nova consulta rapidamente.</p>
        </Link>

        <Link to="/reschedule" className="block bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-colors">
          <h3 className="text-2xl font-semibold text-white mb-2">Remarcar Consulta</h3>
          <p className="text-white/70">Altere a data e horário da sua consulta.</p>
        </Link>

        <Link to="/cancel" className="block bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-colors">
          <h3 className="text-2xl font-semibold text-white mb-2">Cancelar Consulta</h3>
          <p className="text-white/70">Cancele uma consulta já marcada.</p>
        </Link>
      </div>

      {/* Lista de consultas */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8">
        <h3 className="text-2xl font-bold text-white mb-6">Todas as Consultas</h3>

        {loading && (
          <div className="text-center py-12">
            <p className="text-white/70">Carregando consultas...</p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && consultas.length === 0 && (
          <div className="text-center py-12">
            <p className="text-white/70 text-lg">Nenhuma consulta encontrada.</p>
            <Link
              to="/contact"
              className="mt-4 inline-block px-6 py-3 bg-secondary text-white rounded-lg hover:bg-secondary/80 transition-colors"
            >
              Agendar Primeira Consulta
            </Link>
          </div>
        )}

        {!loading && !error && consultas.length > 0 && (
          <div className="space-y-4">
            {consultas.map((consulta) => {
              const { data, hora } = formatarDataHora(consulta.dataHora)
              return (
                <div
                  key={consulta.idConsulta}
                  className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(consulta.status)}`}>
                          {consulta.status}
                        </span>
                        {consulta.prioridade && (
                          <span className="text-white/60 text-sm">
                            Prioridade: {consulta.prioridade}
                          </span>
                        )}
                      </div>
                      <p className="text-white font-semibold text-lg mb-1">
                        Consulta #{consulta.idConsulta}
                      </p>
                      <p className="text-white/70 mb-2">
                        <span className="font-medium">Data:</span> {data} às {hora}
                      </p>
                      {consulta.observacoes && (
                        <p className="text-white/60 text-sm mt-2">
                          {consulta.observacoes}
                        </p>
                      )}
                      <div className="mt-3 text-sm text-white/50">
                        <p>Paciente ID: {consulta.idPaciente}</p>
                        <p>Médico ID: {consulta.idMedico}</p>
                        <p>Duração: {consulta.duracaoMinutos} minutos</p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}


