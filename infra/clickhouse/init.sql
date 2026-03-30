-- =====================================================
-- INTELOPS CLICKHOUSE SCHEMA v1.0
-- Time-series analytics for satellite telemetry,
-- news metrics, and country risk history
-- =====================================================

CREATE TABLE IF NOT EXISTS satellite_telemetry (
    timestamp       DateTime64(3, 'UTC'),
    norad_cat_id    UInt32,
    satellite_name  String,
    latitude        Float64,
    longitude       Float64,
    altitude_km     Float32,
    azimuth         Float32,
    elevation       Float32,
    date            Date MATERIALIZED toDate(timestamp)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (norad_cat_id, timestamp)
TTL toDateTime(date) + INTERVAL 90 DAY
SETTINGS index_granularity = 8192;

CREATE TABLE IF NOT EXISTS news_metrics (
    timestamp       DateTime64(3, 'UTC'),
    source          LowCardinality(String),
    category        LowCardinality(String),
    language        FixedString(5),
    sentiment_score Float32,
    relevance_score Float32,
    article_count   UInt16 DEFAULT 1,
    date            Date MATERIALIZED toDate(timestamp)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (category, source, timestamp)
TTL toDateTime(date) + INTERVAL 180 DAY;

CREATE TABLE IF NOT EXISTS country_risk_history (
    timestamp       DateTime64(3, 'UTC'),
    country_code    FixedString(2),
    composite_score Float32,
    military_score  Float32,
    economic_score  Float32,
    disaster_score  Float32,
    date            Date MATERIALIZED toDate(timestamp)
) ENGINE = ReplacingMergeTree(timestamp)
PARTITION BY toYYYYMM(timestamp)
ORDER BY (country_code, timestamp)
TTL toDateTime(date) + INTERVAL 365 DAY;

-- Materialized view: rolling hourly news sentiment per category
CREATE MATERIALIZED VIEW IF NOT EXISTS news_hourly_sentiment
ENGINE = AggregatingMergeTree()
PARTITION BY toYYYYMM(hour)
ORDER BY (hour, category)
AS SELECT
    toStartOfHour(timestamp) as hour,
    category,
    avgState(sentiment_score) as avg_sentiment,
    countState() as article_count
FROM news_metrics
GROUP BY hour, category;
