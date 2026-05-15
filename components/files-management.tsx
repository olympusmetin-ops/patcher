"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Trash2, RefreshCw, Search } from "lucide-react"

type PatchFile = {
  RelativePath: string
  Hash: string
  Size: number
  LastModified: string
  DownloadUrl: string
}

export function FilesManagement() {
  const [files, setFiles] = useState<PatchFile[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newFile, setNewFile] = useState({ path: "", hash: "", size: "" })

  const fetchFiles = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/files")
      const data = await response.json()
      setFiles(data)
    } catch (error) {
      console.error("Erro ao carregar arquivos:", error)
    } finally {
      setLoading(false)
    }
  }

  const addFile = async () => {
    if (!newFile.path || !newFile.hash || !newFile.size) {
      alert("Preencha todos os campos")
      return
    }

    try {
      const response = await fetch("/api/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: newFile.path,
          hash: newFile.hash,
          size: parseInt(newFile.size),
        }),
      })

      if (response.ok) {
        setDialogOpen(false)
        setNewFile({ path: "", hash: "", size: "" })
        fetchFiles()
      } else {
        const data = await response.json()
        alert(data.error || "Erro ao adicionar arquivo")
      }
    } catch (error) {
      console.error("Erro ao adicionar arquivo:", error)
      alert("Erro ao adicionar arquivo")
    }
  }

  const deleteFile = async (path: string) => {
    if (!confirm(`Tem certeza que deseja remover ${path}?`)) return

    try {
      const response = await fetch("/api/files", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path }),
      })

      if (response.ok) {
        fetchFiles()
      } else {
        alert("Erro ao remover arquivo")
      }
    } catch (error) {
      console.error("Erro ao remover arquivo:", error)
    }
  }

  useEffect(() => {
    fetchFiles()
  }, [])

  const filteredFiles = files.filter((f) =>
    f.RelativePath.toLowerCase().includes(search.toLowerCase())
  )

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`
    return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Gerenciamento de Arquivos</h1>
        <div className="flex gap-2">
          <Button onClick={fetchFiles} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Arquivo
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Arquivo ao Patcher</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="path">Caminho Relativo</Label>
                  <Input
                    id="path"
                    placeholder="pack/textures.epk"
                    value={newFile.path}
                    onChange={(e) => setNewFile({ ...newFile, path: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hash">Hash MD5</Label>
                  <Input
                    id="hash"
                    placeholder="d41d8cd98f00b204e9800998ecf8427e"
                    value={newFile.hash}
                    onChange={(e) => setNewFile({ ...newFile, hash: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="size">Tamanho (bytes)</Label>
                  <Input
                    id="size"
                    type="number"
                    placeholder="1048576"
                    value={newFile.size}
                    onChange={(e) => setNewFile({ ...newFile, size: e.target.value })}
                  />
                </div>
                <Button onClick={addFile} className="w-full">
                  Adicionar
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lista de Arquivos ({files.length})</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-muted-foreground py-8">Carregando...</p>
          ) : filteredFiles.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Nenhum arquivo encontrado
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Caminho</TableHead>
                    <TableHead>Hash</TableHead>
                    <TableHead>Tamanho</TableHead>
                    <TableHead>Modificado</TableHead>
                    <TableHead className="w-20">Acoes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFiles.map((file) => (
                    <TableRow key={file.RelativePath}>
                      <TableCell className="font-mono text-sm">
                        {file.RelativePath}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {file.Hash.substring(0, 8)}...
                      </TableCell>
                      <TableCell>{formatSize(file.Size)}</TableCell>
                      <TableCell>
                        {new Date(file.LastModified).toLocaleDateString("pt-BR")}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteFile(file.RelativePath)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Nota Importante</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            Os arquivos fisicos devem estar hospedados na sua Hostinger no diretorio
            <code className="mx-1 px-2 py-1 bg-muted rounded">/uploads/</code>.
          </p>
          <p>
            O caminho relativo aqui deve corresponder ao caminho do arquivo na Hostinger.
            Por exemplo, se o arquivo esta em{" "}
            <code className="px-2 py-1 bg-muted rounded">/uploads/pack/textures.epk</code>
            , o caminho relativo seria{" "}
            <code className="px-2 py-1 bg-muted rounded">pack/textures.epk</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
