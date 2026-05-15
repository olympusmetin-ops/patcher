"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Save, RefreshCw } from "lucide-react"

type Config = {
  patcher_name: string
  patcher_version: string
  game_exe_name: string
  config_exe_name: string
  maintenance_mode: boolean
  files_base_url: string
}

export function SettingsContent() {
  const [config, setConfig] = useState<Config>({
    patcher_name: "",
    patcher_version: "",
    game_exe_name: "",
    config_exe_name: "",
    maintenance_mode: false,
    files_base_url: "",
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const fetchConfig = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/config")
      const data = await response.json()
      setConfig(data)
    } catch (error) {
      console.error("Erro ao carregar configuracoes:", error)
    } finally {
      setLoading(false)
    }
  }

  const saveConfig = async () => {
    setSaving(true)
    try {
      const response = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...config,
          maintenance_mode: config.maintenance_mode ? "1" : "0",
        }),
      })

      if (response.ok) {
        alert("Configuracoes salvas com sucesso!")
      } else {
        alert("Erro ao salvar configuracoes")
      }
    } catch (error) {
      console.error("Erro ao salvar:", error)
      alert("Erro ao salvar configuracoes")
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    fetchConfig()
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
        <h1 className="text-3xl font-bold">Configuracoes</h1>
        <div className="flex gap-2">
          <Button onClick={fetchConfig} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Recarregar
          </Button>
          <Button onClick={saveConfig} disabled={saving} size="sm">
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Informacoes do Patcher</CardTitle>
            <CardDescription>
              Configuracoes basicas exibidas no cliente do patcher
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patcher_name">Nome do Patcher</Label>
                <Input
                  id="patcher_name"
                  value={config.patcher_name}
                  onChange={(e) =>
                    setConfig({ ...config, patcher_name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="patcher_version">Versao</Label>
                <Input
                  id="patcher_version"
                  value={config.patcher_version}
                  onChange={(e) =>
                    setConfig({ ...config, patcher_version: e.target.value })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Executaveis do Jogo</CardTitle>
            <CardDescription>
              Nomes dos executaveis que o patcher ira iniciar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="game_exe_name">Executavel do Jogo</Label>
                <Input
                  id="game_exe_name"
                  value={config.game_exe_name}
                  onChange={(e) =>
                    setConfig({ ...config, game_exe_name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="config_exe_name">Executavel de Configuracao</Label>
                <Input
                  id="config_exe_name"
                  value={config.config_exe_name}
                  onChange={(e) =>
                    setConfig({ ...config, config_exe_name: e.target.value })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>URL Base dos Arquivos</CardTitle>
            <CardDescription>
              URL da sua Hostinger onde os arquivos do patch estao hospedados
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="files_base_url">URL Base</Label>
              <Input
                id="files_base_url"
                placeholder="https://patcher.seuservidor.com/uploads/"
                value={config.files_base_url}
                onChange={(e) =>
                  setConfig({ ...config, files_base_url: e.target.value })
                }
              />
              <p className="text-xs text-muted-foreground">
                Esta URL sera combinada com o caminho relativo de cada arquivo.
                Exemplo: Se a URL base for https://patcher.seuservidor.com/uploads/ e o
                arquivo for pack/textures.epk, a URL final sera
                https://patcher.seuservidor.com/uploads/pack/textures.epk
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Modo de Manutencao</CardTitle>
            <CardDescription>
              Quando ativado, o patcher exibira uma mensagem de manutencao
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Modo de Manutencao</Label>
                <p className="text-sm text-muted-foreground">
                  {config.maintenance_mode
                    ? "O servidor esta em manutencao"
                    : "O servidor esta online"}
                </p>
              </div>
              <Switch
                checked={config.maintenance_mode}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, maintenance_mode: checked })
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
