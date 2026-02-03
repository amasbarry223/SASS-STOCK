import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const organizationMembers = await db.organizationMember.findMany({
      where: { userId: session.user.id },
      select: { organizationId: true }
    })

    const organizationIds = organizationMembers.map(m => m.organizationId)

    // If user has no organizations, return empty array
    if (organizationIds.length === 0) {
      return NextResponse.json([])
    }

    const products = await db.product.findMany({
      where: { organizationId: { in: organizationIds } },
      select: {
        id: true,
        sku: true,
        name: true,
        currentStock: true,
        unit: true,
        organizationId: true,
      },
      orderBy: { name: "asc" }
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error("Products simple GET error:", error)
    
    // Log more details about the error
    if (error instanceof Error) {
      console.error("Error message:", error.message)
      console.error("Error stack:", error.stack)
    }
    
    // Return more detailed error in development
    const errorMessage = process.env.NODE_ENV === "development" 
      ? `Erreur lors de la récupération des produits: ${error instanceof Error ? error.message : String(error)}`
      : "Erreur lors de la récupération des produits"
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}
