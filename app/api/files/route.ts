import { sql, getConfig } from "@/lib/db"
import { NextResponse } from "next/server"

// CORS headers for patcher client
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders })
}

// GET /api/files - Returns file list for patcher client
export async function GET() {
  try {
    const files = await sql`
      SELECT relative_path, file_hash, file_size, last_modified 
      FROM files 
      WHERE is_active = TRUE
      ORDER BY relative_path
    `

    const filesBaseUrl = await getConfig("files_base_url") || ""

    const fileList = files.map((file) => ({
      RelativePath: file.relative_path,
      Hash: file.file_hash,
      Size: Number(file.file_size),
      LastModified: file.last_modified,
      DownloadUrl: `${filesBaseUrl}${file.relative_path}`,
    }))

    return NextResponse.json(fileList, { headers: corsHeaders })
  } catch (error) {
    console.error("Error fetching files:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}

// POST /api/files - Add a new file (admin only)
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { path, hash, size } = body

    if (!path || !hash || size === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: path, hash, size" },
        { status: 400, headers: corsHeaders }
      )
    }

    await sql`
      INSERT INTO files (relative_path, file_hash, file_size, last_modified, updated_at)
      VALUES (${path}, ${hash}, ${size}, NOW(), NOW())
      ON CONFLICT (relative_path)
      DO UPDATE SET 
        file_hash = ${hash},
        file_size = ${size},
        last_modified = NOW(),
        updated_at = NOW(),
        is_active = TRUE
    `

    return NextResponse.json(
      { success: true, message: "File added successfully" },
      { headers: corsHeaders }
    )
  } catch (error) {
    console.error("Error adding file:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}

// DELETE /api/files - Delete a file (admin only)
export async function DELETE(request: Request) {
  try {
    const body = await request.json()
    const { path } = body

    if (!path) {
      return NextResponse.json(
        { error: "Missing file path" },
        { status: 400, headers: corsHeaders }
      )
    }

    await sql`
      UPDATE files 
      SET is_active = FALSE, updated_at = NOW() 
      WHERE relative_path = ${path}
    `

    return NextResponse.json(
      { success: true, message: "File deleted successfully" },
      { headers: corsHeaders }
    )
  } catch (error) {
    console.error("Error deleting file:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}
