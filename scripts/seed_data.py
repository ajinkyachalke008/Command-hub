#!/usr/bin/env python3
"""
scripts/seed_data.py — IntelOps Initial Data Seeder

Seeds the platform with real data from live APIs and inserts them into PostgreSQL.
"""

import argparse
import json
import sys
from datetime import datetime, timezone
import httpx
import psycopg2
from psycopg2.extras import execute_batch

DB_DSN = "postgresql://postgres:postgres@localhost:5432/intelops"

def get_db_connection():
    try:
        return psycopg2.connect(DB_DSN)
    except Exception as e:
        print(f"   ⚠️  Database connection failed: {e}")
        return None

def seed_satellites(count: int = 50):
    print(f"🛰️  Fetching top {count} satellites from CelesTrak...")
    try:
        resp = httpx.get("https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=json", timeout=30.0)
        satellites = resp.json()[:count]
        print(f"   ✅ Fetched {len(satellites)} satellite TLEs")
        
        conn = get_db_connection()
        if not conn: return satellites
        
        cursor = conn.cursor()
        query = """
            INSERT INTO satellites (norad_cat_id, name, tle_line1, tle_line2, tle_epoch)
            VALUES (%s, %s, %s, %s, %s)
            ON CONFLICT (norad_cat_id) DO UPDATE SET
                tle_line1 = EXCLUDED.tle_line1,
                tle_line2 = EXCLUDED.tle_line2,
                tle_epoch = EXCLUDED.tle_epoch,
                updated_at = NOW();
        """
        values = [
            (s.get('NORAD_CAT_ID'), s.get('OBJECT_NAME', 'UNKNOWN'), s.get('TLE_LINE1'), s.get('TLE_LINE2'), s.get('EPOCH'))
            for s in satellites if s.get('NORAD_CAT_ID')
        ]
        execute_batch(cursor, query, values)
        conn.commit()
        cursor.close()
        conn.close()
        print(f"   💾 Inserted {len(values)} satellites into PostgreSQL")
        return satellites
    except Exception as e:
        print(f"   ⚠️  CelesTrak fetch/insert failed: {e}")
        return []

def seed_infrastructure(region: str = "Mumbai"):
    print(f"🏗️  Fetching infrastructure assets for {region}...")
    bbox = {
        "Mumbai": "18.85,72.75,19.30,73.05",
        "Delhi": "28.40,76.80,28.90,77.35",
        "London": "51.35,-0.35,51.65,0.15",
        "Washington": "38.78,-77.15,38.98,-76.90",
    }.get(region, "18.85,72.75,19.30,73.05")

    query = f"""
    [out:json][timeout:30];
    (
      node["power"="plant"]({bbox});
      node["telecom"="data_center"]({bbox});
      node["military"="base"]({bbox});
      node["amenity"="hospital"]({bbox});
    );
    out body;
    """
    try:
        resp = httpx.post("https://overpass-api.de/api/interpreter", data={"data": query}, timeout=45.0)
        elements = resp.json().get("elements", [])
        print(f"   ✅ Fetched {len(elements)} infrastructure assets in {region}")
        
        conn = get_db_connection()
        if not conn: return elements
        
        cursor = conn.cursor()
        sql = """
            INSERT INTO infrastructure_assets (osm_id, osm_type, asset_type, category, location, osm_tags)
            VALUES (%s, %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326), %s)
            ON CONFLICT (osm_id, osm_type) DO NOTHING;
        """
        values = []
        for el in elements:
            tags = el.get("tags", {})
            cat = "power" if "power" in tags else "telecom" if "telecom" in tags else "military" if "military" in tags else "amenity"
            values.append((str(el["id"]), "node", tags.get(cat, "unknown"), cat, el["lon"], el["lat"], json.dumps(tags)))
            
        execute_batch(cursor, sql, values)
        conn.commit()
        cursor.close()
        conn.close()
        print(f"   💾 Inserted {len(values)} infrastructure assets via PostGIS")
        return elements
    except Exception as e:
        print(f"   ⚠️  Overpass API fetch/insert failed: {e}")
        return []

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--satellites", type=int, default=50)
    parser.add_argument("--infra-region", type=str, default="Mumbai")
    args = parser.parse_args()
    
    seed_satellites(args.satellites)
    seed_infrastructure(args.infra_region)
    print("✅ Seed complete! Start services with: docker compose up -d")

if __name__ == "__main__":
    main()
