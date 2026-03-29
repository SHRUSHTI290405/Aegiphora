create database if not exists aegiphora;

create table if not exists aegiphora.telemetry_events
(
    event_time DateTime,
    source String,
    asset String,
    event_type String,
    severity String,
    payload String
)
engine = MergeTree
order by (event_time, source, asset);

