import { sql } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders })
}

// GET /api/news - Returns news/events list
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") || "all"

    let news
    if (type === "all") {
      news = await sql`
        SELECT id, title, content, type, created_at 
        FROM news 
        WHERE is_active = TRUE
        ORDER BY created_at DESC
      `
    } else {
      news = await sql`
        SELECT id, title, content, type, created_at 
        FROM news 
        WHERE is_active = TRUE AND type = ${type}
        ORDER BY created_at DESC
      `
    }

    const formatted = news.map((item) => ({
      id: item.id,
      title: item.title,
      content: item.content,
      type: item.type,
      date: new Date(item.created_at).toISOString().split("T")[0],
    }))

    return NextResponse.json(formatted, { headers: corsHeaders })
  } catch (error) {
    console.error("Error fetching news:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}

// POST /api/news - Add news (admin only)
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, content, type = "news" } = body

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400, headers: corsHeaders }
      )
    }

    if (!["news", "event"].includes(type)) {
      return NextResponse.json(
        { error: "Type must be news or event" },
        { status: 400, headers: corsHeaders }
      )
    }

    const result = await sql`
      INSERT INTO news (title, content, type)
      VALUES (${title}, ${content}, ${type})
      RETURNING id
    `

    return NextResponse.json(
      { success: true, id: result[0].id, message: "News added successfully" },
      { headers: corsHeaders }
    )
  } catch (error) {
    console.error("Error adding news:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}

// PUT /api/news - Update news (admin only)
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, title, content, type = "news" } = body

    if (!id || !title || !content) {
      return NextResponse.json(
        { error: "ID, title and content are required" },
        { status: 400, headers: corsHeaders }
      )
    }

    await sql`
      UPDATE news 
      SET title = ${title}, content = ${content}, type = ${type}, updated_at = NOW()
      WHERE id = ${id}
    `

    return NextResponse.json(
      { success: true, message: "News updated successfully" },
      { headers: corsHeaders }
    )
  } catch (error) {
    console.error("Error updating news:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}

// DELETE /api/news - Delete news (admin only)
export async function DELETE(request: Request) {
  try {
    const body = await request.json()
    const { id } = body

    if (!id) {
      return NextResponse.json(
        { error: "News ID is required" },
        { status: 400, headers: corsHeaders }
      )
    }

    await sql`
      UPDATE news 
      SET is_active = FALSE, updated_at = NOW() 
      WHERE id = ${id}
    `

    return NextResponse.json(
      { success: true, message: "News deleted successfully" },
      { headers: corsHeaders }
    )
  } catch (error) {
    console.error("Error deleting news:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}
