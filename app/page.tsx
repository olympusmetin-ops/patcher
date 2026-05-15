import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Server, Download, Settings } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Metin2 Patcher API</CardTitle>
          <CardDescription>
            Sistema de atualizacao automatica do cliente Metin2
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <Server className="h-6 w-6 mx-auto text-muted-foreground" />
              <p className="text-sm font-medium">API Online</p>
            </div>
            <div className="space-y-1">
              <Download className="h-6 w-6 mx-auto text-muted-foreground" />
              <p className="text-sm font-medium">Downloads</p>
            </div>
            <div className="space-y-1">
              <Settings className="h-6 w-6 mx-auto text-muted-foreground" />
              <p className="text-sm font-medium">Gerenciado</p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-muted-foreground text-center">
              Esta e a API do patcher. Os endpoints estao disponiveis para o cliente do patcher.
            </p>

            <div className="bg-muted rounded-lg p-4 text-sm font-mono space-y-1">
              <p className="text-muted-foreground">Endpoints disponiveis:</p>
              <p>/api/files - Lista de arquivos</p>
              <p>/api/news - Noticias e eventos</p>
              <p>/api/config - Configuracao do patcher</p>
              <p>/api/heartbeat - Status do servidor</p>
            </div>
          </div>

          <Button asChild className="w-full">
            <Link href="/admin/login">
              <Shield className="h-4 w-4 mr-2" />
              Acessar Painel Admin
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
