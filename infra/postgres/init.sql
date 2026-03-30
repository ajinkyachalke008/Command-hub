-- =====================================================
-- INTELOPS POSTGRESQL SCHEMA v1.0
-- Auto-loaded by docker-entrypoint-initdb.d
-- =====================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pgvector";

-- =====================================================
-- DOMAIN: SIGNAL INTELLIGENCE
-- =====================================================

CREATE TABLE satellites (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    norad_cat_id    INT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    tle_line1       TEXT NOT NULL,
    tle_line2       TEXT NOT NULL,
    tle_epoch       TIMESTAMPTZ NOT NULL,
    category        VARCHAR(50),
    operator        TEXT,
    country_code    CHAR(2),
    orbit_type      VARCHAR(20),
    frequency_mhz   NUMERIC(10,4),
    status          VARCHAR(20) DEFAULT 'active',
    last_tle_update TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE satellite_passes (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    norad_cat_id    INT NOT NULL REFERENCES satellites(norad_cat_id),
    ground_station_lat  NUMERIC(9,6) NOT NULL,
    ground_station_lon  NUMERIC(9,6) NOT NULL,
    aos_time        TIMESTAMPTZ NOT NULL,
    los_time        TIMESTAMPTZ NOT NULL,
    max_elevation   NUMERIC(5,2) NOT NULL,
    aos_azimuth     NUMERIC(6,2),
    los_azimuth     NUMERIC(6,2),
    duration_sec    INT GENERATED ALWAYS AS (
                        EXTRACT(EPOCH FROM (los_time - aos_time))::INT
                    ) STORED,
    recorded        BOOLEAN DEFAULT FALSE,
    recording_path  TEXT,
    decoded         BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE signal_recordings (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pass_id         UUID REFERENCES satellite_passes(id),
    norad_cat_id    INT REFERENCES satellites(norad_cat_id),
    format          VARCHAR(20) NOT NULL,
    file_path       TEXT NOT NULL,
    file_size_bytes BIGINT,
    center_freq_hz  BIGINT,
    sample_rate_hz  INT,
    duration_sec    INT,
    decoded_text    TEXT,
    metadata        JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- DOMAIN: INFRASTRUCTURE INTELLIGENCE
-- =====================================================

CREATE TABLE infrastructure_assets (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    osm_id          TEXT NOT NULL,
    osm_type        VARCHAR(10) NOT NULL,
    asset_type      VARCHAR(100) NOT NULL,
    category        VARCHAR(100) NOT NULL,
    subcategory     VARCHAR(100),
    name            TEXT,
    operator        TEXT,
    country_code    CHAR(2),
    location        GEOMETRY(POINT, 4326) NOT NULL,
    bounding_box    GEOMETRY(POLYGON, 4326),
    address         TEXT,
    osm_tags        JSONB,
    risk_score      NUMERIC(5,2),
    risk_factors    JSONB,
    last_verified   TIMESTAMPTZ,
    change_type     VARCHAR(20),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(osm_id, osm_type)
);

CREATE INDEX idx_infra_location ON infrastructure_assets USING GIST(location);
CREATE INDEX idx_infra_category ON infrastructure_assets(category);
CREATE INDEX idx_infra_risk ON infrastructure_assets(risk_score DESC)
    WHERE change_type != 'deleted';
CREATE INDEX idx_infra_operator ON infrastructure_assets(operator)
    WHERE operator IS NOT NULL;

CREATE TABLE infrastructure_dependencies (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_asset_id UUID NOT NULL REFERENCES infrastructure_assets(id),
    target_asset_id UUID NOT NULL REFERENCES infrastructure_assets(id),
    dependency_type VARCHAR(50) NOT NULL,
    strength        NUMERIC(3,2),
    distance_km     NUMERIC(8,3),
    computed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(source_asset_id, target_asset_id, dependency_type)
);

-- =====================================================
-- DOMAIN: EVENT INTELLIGENCE
-- =====================================================

CREATE TABLE news_articles (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    article_hash    VARCHAR(64) UNIQUE NOT NULL,
    url             TEXT NOT NULL,
    source          TEXT NOT NULL,
    title           TEXT NOT NULL,
    summary         TEXT,
    full_text       TEXT,
    category        VARCHAR(50),
    language        CHAR(5),
    locations       JSONB,
    entities        TEXT[],
    signals         TEXT[],
    sentiment_score NUMERIC(4,3),
    relevance_score NUMERIC(4,3),
    embedding       vector(768),
    published_at    TIMESTAMPTZ,
    ingested_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_news_published ON news_articles(published_at DESC);
CREATE INDEX idx_news_category ON news_articles(category);
CREATE INDEX idx_news_signals ON news_articles USING GIN(signals);
CREATE INDEX idx_news_embedding ON news_articles
    USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

CREATE TABLE country_risk_index (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_code    CHAR(2) NOT NULL,
    country_name    TEXT NOT NULL,
    composite_score NUMERIC(5,2) NOT NULL,
    military_score  NUMERIC(5,2),
    economic_score  NUMERIC(5,2),
    disaster_score  NUMERIC(5,2),
    escalation_score NUMERIC(5,2),
    political_score NUMERIC(5,2),
    humanitarian_score NUMERIC(5,2),
    technology_score NUMERIC(5,2),
    energy_score    NUMERIC(5,2),
    food_score      NUMERIC(5,2),
    health_score    NUMERIC(5,2),
    environment_score NUMERIC(5,2),
    social_score    NUMERIC(5,2),
    computed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_country_risk ON country_risk_index(computed_at DESC);

-- =====================================================
-- DOMAIN: HUMAN INTELLIGENCE
-- =====================================================

CREATE TABLE simulations (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            TEXT NOT NULL,
    seed_content    TEXT NOT NULL,
    seed_type       VARCHAR(50),
    agent_count     INT NOT NULL DEFAULT 1000,
    parameters      JSONB,
    status          VARCHAR(20) DEFAULT 'pending',
    progress_pct    INT DEFAULT 0,
    prediction_report TEXT,
    collective_metrics JSONB,
    started_at      TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE simulation_checkpoints (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    simulation_id   UUID NOT NULL REFERENCES simulations(id),
    step            INT NOT NULL,
    avg_sentiment   NUMERIC(4,3),
    opinion_clusters INT,
    dominant_narrative TEXT,
    volatility_index NUMERIC(4,3),
    agent_sample    JSONB,
    emergent_events TEXT[],
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- CROSS-DOMAIN CORRELATIONS
-- =====================================================

CREATE TABLE intelligence_correlations (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    correlation_type TEXT NOT NULL,
    domains         TEXT[] NOT NULL,
    confidence      NUMERIC(4,3) NOT NULL,
    fused_threat_score NUMERIC(5,2),
    geolocation     GEOMETRY(POINT, 4326),
    radius_km       NUMERIC(8,3),
    narrative       TEXT,
    signal_refs     UUID[],
    infra_refs      UUID[],
    event_refs      UUID[],
    human_refs      UUID[],
    model_version   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_correlations_geo
    ON intelligence_correlations USING GIST(geolocation);
CREATE INDEX idx_correlations_created
    ON intelligence_correlations(created_at DESC);
CREATE INDEX idx_correlations_threat
    ON intelligence_correlations(fused_threat_score DESC);
