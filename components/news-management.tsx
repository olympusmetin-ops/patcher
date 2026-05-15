"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Trash2, RefreshCw, Edit, Newspaper, Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"

type NewsItem = {
  id: number
  title: string
  content: string
  type: "news" | "event"
  date: string
}

export function NewsManagement() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null)
  const [form, setForm] = useState({ title: "", content: "", type: "news" as "news" | "event" })

  const fetchNews = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/news")
      const data = await response.json()
      setNews(data)
    } catch (error) {
      console.error("Erro ao carregar noticias:", error)
    } finally {
      setLoading(false)
    }
  }

  const saveNews = async () => {
    if (!form.title || !form.content) {
      alert("Preencha titulo e conteudo")
      return
    }

    try {
      const method = editingItem ? "PUT" : "POST"
      const body = editingItem
        ? { id: editingItem.id, ...form }
        : form

      const response = await fetch("/api/news", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (response.ok) {
        setDialogOpen(false)
        setEditingItem(null)
        setForm({ title: "", content: "", type: "news" })
        fetchNews()
      } else {
        const data = await response.json()
        alert(data.error || "Erro ao salvar")
      }
    } catch (error) {
      console.error("Erro ao salvar:", error)
      alert("Erro ao salvar")
    }
  }

  const deleteNews = async (id: number) => {
    if (!confirm("Tem certeza que deseja remover esta noticia?")) return

    try {
      const response = await fetch("/api/news", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })

      if (response.ok) {
        fetchNews()
      } else {
        alert("Erro ao remover")
      }
    } catch (error) {
      console.error("Erro ao remover:", error)
    }
  }

  const openEdit = (item: NewsItem) => {
    setEditingItem(item)
    setForm({ title: item.title, content: item.content, type: item.type })
    setDialogOpen(true)
  }

  const openCreate = () => {
    setEditingItem(null)
    setForm({ title: "", content: "", type: "news" })
    setDialogOpen(true)
  }

  useEffect(() => {
    fetchNews()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Noticias e Eventos</h1>
        <div className="flex gap-2">
          <Button onClick={fetchNews} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4 mr-2" />
                Nova Noticia
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editingItem ? "Editar Noticia" : "Nova Noticia"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titulo</Label>
                  <Input
                    id="title"
                    placeholder="Titulo da noticia"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Tipo</Label>
                  <Select
                    value={form.type}
                    onValueChange={(value: "news" | "event") =>
                      setForm({ ...form, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="news">Noticia</SelectItem>
                      <SelectItem value="event">Evento</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content">Conteudo</Label>
                  <Textarea
                    id="content"
                    placeholder="Conteudo da noticia..."
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    rows={6}
                  />
                </div>
                <Button onClick={saveNews} className="w-full">
                  {editingItem ? "Salvar Alteracoes" : "Criar Noticia"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground py-8">Carregando...</p>
      ) : news.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Newspaper className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhuma noticia cadastrada</p>
            <Button onClick={openCreate} className="mt-4">
              <Plus className="h-4 w-4 mr-2" />
              Criar primeira noticia
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {news.map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{item.title}</CardTitle>
                      <Badge variant={item.type === "event" ? "default" : "secondary"}>
                        {item.type === "event" ? (
                          <>
                            <Calendar className="h-3 w-3 mr-1" />
                            Evento
                          </>
                        ) : (
                          <>
                            <Newspaper className="h-3 w-3 mr-1" />
                            Noticia
                          </>
                        )}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(item.date).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(item)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteNews(item.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {item.content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
