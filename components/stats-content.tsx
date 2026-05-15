"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { RefreshCw, Download } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  LineChart,
  Line,
} from "recharts"

type Stats = {
  active_users: number
  data_transferred: { today_gb: number }
  avg_download_speed: number
  top_files: Array<{ file_path: string; download_count: number }>
  hourly_data: Array<{ hour: string; data_mb: number }>
  system: { total_files: number }
  last_updated: string
}

export function StatsContent() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/stats")
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error("Erro ao carregar estatisticas:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Estatisticas</h1>
        <Button onClick={fetchStats} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Atualizar
        </Button>
      </div>

      {/* Download Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Atividade de Download por Hora (Hoje)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats?.hourly_data ?? []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip
                formatter={(value: number) => [`${value.toFixed(2)} MB`, "Dados Transferidos"]}
                labelFormatter={(label) => `Hora: ${label}:00`}
              />
              <Bar dataKey="data_mb" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Speed Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Tendencia de Velocidade</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={stats?.hourly_data ?? []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip
                formatter={(value: number) => [`${value.toFixed(2)} MB`, "Dados"]}
                labelFormatter={(label) => `Hora: ${label}:00`}
              />
              <Line
                type="monotone"
                dataKey="data_mb"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Downloaded Files */}
      <Card>
        <CardHeader>
          <CardTitle>Arquivos Mais Baixados Hoje</CardTitle>
        </CardHeader>
        <CardContent>
          {stats?.top_files && stats.top_files.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Arquivo</TableHead>
                  <TableHead className="text-right">Downloads</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.top_files.map((file, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-mono text-sm flex items-center gap-2">
                      <Download className="h-4 w-4 text-muted-foreground" />
                      {file.file_path}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {file.download_count}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Nenhum download registrado hoje
            </p>
          )}
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{stats?.active_users ?? 0}</div>
            <p className="text-sm text-muted-foreground">Usuarios Ativos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {stats?.data_transferred?.today_gb?.toFixed(3) ?? 0} GB
            </div>
            <p className="text-sm text-muted-foreground">Transferido Hoje</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {stats?.avg_download_speed?.toFixed(2) ?? 0} MB/s
            </div>
            <p className="text-sm text-muted-foreground">Velocidade Media</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{stats?.system?.total_files ?? 0}</div>
            <p className="text-sm text-muted-foreground">Arquivos no Patcher</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
