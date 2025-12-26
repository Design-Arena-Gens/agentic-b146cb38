import { NextResponse } from "next/server";
import { generateShortPlan } from "@/lib/generator";

export async function POST() {
  const plan = generateShortPlan();
  return NextResponse.json(plan);
}

export async function GET() {
  return POST();
}
