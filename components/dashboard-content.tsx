"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, HardDrive, Zap, RefreshCw, Trash2 } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

type Stats = {
  active_users: number
  data_transferred: { today_gb: number }
  avg_download_speed: number
  top_files: Array<{ file_path: string; download_count: number }>
  hourly_data: Array<{ hour: string; data_mb: number }>
  system: { total_files: number; disk_usage_mb: number }
  last_updated: string
}

export function DashboardContent() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<string>("")

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/stats")
      const data = await response.json()
      setStats(data)
      setLastUpdated(new Date().toLocaleTimeString())
    } catch (error) {
      console.error("Erro ao carregar estatisticas:", error)
    } finally {
      setLoading(false)
    }
  }

  const clearLogs = async () => {
    if (!confirm("Tem certeza de que deseja limpar todos os logs de download?")) {
      return
    }

    try {
      const response = await fetch("/api/stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_logs" }),
      })
      const result = await response.json()

      if (result.success) {
        alert(`Logs limpos! ${result.deleted} entradas removidas.`)
        fetchStats()
      }
    } catch (error) {
      console.error("Erro ao limpar logs:", error)
      alert("Erro ao limpar logs")
    }
  }

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Painel</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            Ultima atualizacao: {lastUpdated}
          </span>
          <Button onClick={fetchStats} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Ativos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.active_users ?? 0}</div>
            <p className="text-xs text-muted-foreground">Baixando agora</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Dados Transferidos</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.data_transferred?.today_gb?.toFixed(3) ?? 0} GB
            </div>
            <p className="text-xs text-muted-foreground">Hoje</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Velocidade Media</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.avg_download_speed?.toFixed(2) ?? 0} MB/s
            </div>
            <p className="text-xs text-muted-foreground">Downloads de hoje</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Atividade de Download (24h)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats?.hourly_data ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip
                  formatter={(value: number) => [`${value.toFixed(2)} MB`, "Dados"]}
                  labelFormatter={(label) => `Hora: ${label}:00`}
                />
                <Bar dataKey="data_mb" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informacoes do Sistema</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Total de Arquivos</span>
              <span className="font-medium">{stats?.system?.total_files ?? 0}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Arquivos na Hostinger</span>
              <span className="font-medium text-green-600">Configurado</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Banco de Dados</span>
              <span className="font-medium text-green-600">Neon (PostgreSQL)</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acoes Rapidas</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Button asChild>
            <a href="/admin/files">Gerenciar Arquivos</a>
          </Button>
          <Button asChild variant="secondary">
            <a href="/admin/news">Adicionar Noticia</a>
          </Button>
          <Button asChild variant="secondary">
            <a href="/admin/settings">Configuracoes</a>
          </Button>
          <Button variant="destructive" onClick={clearLogs}>
            <Trash2 className="h-4 w-4 mr-2" />
            Limpar Logs
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
