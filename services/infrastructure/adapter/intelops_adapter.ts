// Infrastructure Intelligence Adapter — bridges Sightline into IntelOps.
import type { NextRequest } from "next/server";

interface InfraAsset {
  id: string;
  category: string;
  lat: number;
  lon: number;
  risk_score: number;
  name: string;
}

const SIGHTLINE_URL = process.env.SIGHTLINE_URL || "http://localhost:8002";

export async function fetchInfraAssets(): Promise<InfraAsset[]> {
  try {
    const res = await fetch(`${SIGHTLINE_URL}/api/assets`);
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export function transformToKafkaSchema(asset: any) {
  return {
    domain: "infrastructure",
    source: "sightline",
    event_type: "asset_status",
    asset_id: asset.id,
    name: asset.name || asset.id,
    category: asset.category,
    lat: asset.lat,
    lon: asset.lon,
    risk_score: asset.risk_score || 0,
  };
}
