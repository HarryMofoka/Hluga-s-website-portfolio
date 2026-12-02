"use client";

import React, { useMemo, useState } from "react";
import { AnalyticsData } from "../types";
import {
  TrendingUp,
  Users,
  Eye,
  Clock,
  Activity,
  Globe,
  Smartphone,
  Layers,
} from "lucide-react";

interface AnalyticsTabProps {
  analytics: AnalyticsData;
}

const RANGE_DAYS: Record<"7d" | "30d" | "90d" | "all", number | null> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  all: null,
};

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ analytics }) => {
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "all">("7d");

  const filteredMetrics = useMemo(() => {
    const metrics = analytics.dailyMetrics || [];
    const days = RANGE_DAYS[timeRange];
    if (!days) return metrics;
    return metrics.slice(-days);
  }, [analytics.dailyMetrics, timeRange]);

  const rangeViews = useMemo(
    () =>
      timeRange === "all"
        ? analytics.totalViews
        : filteredMetrics.reduce((sum, m) => sum + m.views, 0),
    [analytics.totalViews, filteredMetrics, timeRange]
  );

  const rangeVisitors = useMemo(
    () =>
      timeRange === "all"
        ? analytics.uniqueVisitors
        : filteredMetrics.reduce((sum, m) => sum + m.visitors, 0),
    [analytics.uniqueVisitors, filteredMetrics, timeRange]
  );

  // Safe SVG curve path even with 0 or 1 data points
  const chartHeight = 160;
  const chartWidth = 600;
  const maxViews = Math.max(...filteredMetrics.map((m) => m.views), 1);
  const points = filteredMetrics.map((m, idx) => {
    const denom = Math.max(filteredMetrics.length - 1, 1);
    const x = filteredMetrics.length === 1 ? chartWidth / 2 : (idx / denom) * chartWidth;
    const y = chartHeight - (m.views / maxViews) * (chartHeight - 24) - 12;
    return { x, y, date: m.date, views: m.views, visitors: m.visitors };
  });

  const pathD = points.reduce(
    (acc, pt, idx) => (idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`),
    ""
  );
  const areaD = points.length > 1 ? `${pathD} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z` : "";

  return (
    <div className="cms-tab-content">
      {/* Header & Working Time-Range Filter */}
      <div className="cms-card-header" style={{ marginBottom: "1.5rem" }}>
        <div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, margin: 0 }}>
            Analytics Overview
          </h2>
          <p style={{ color: "var(--hl-muted)", fontSize: "0.85rem", marginTop: "0.25rem" }}>
            Live portfolio traffic, visitor trends &amp; project engagement ({timeRange.toUpperCase()})
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }} role="group" aria-label="Analytics time range">
          {(["7d", "30d", "90d", "all"] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setTimeRange(range)}
              aria-pressed={timeRange === range}
              className={`cms-btn ${timeRange === range ? "" : "cms-btn-secondary"}`}
              style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem" }}
            >
              {range.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="cms-grid-4">
        <div className="cms-card">
          <div className="cms-card-header">
            <span className="cms-card-title">
              <Eye size={18} color="var(--hl-accent)" /> Page Views
            </span>
          </div>
          <div className="cms-metric-num">{rangeViews.toLocaleString()}</div>
          <div className="cms-metric-label">Window: {timeRange.toUpperCase()}</div>
        </div>

        <div className="cms-card">
          <div className="cms-card-header">
            <span className="cms-card-title">
              <Users size={18} color="var(--hl-accent)" /> Unique Visitors
            </span>
          </div>
          <div className="cms-metric-num">{rangeVisitors.toLocaleString()}</div>
          <div className="cms-metric-label">Hashed anonymous sessions</div>
        </div>

        <div className="cms-card">
          <div className="cms-card-header">
            <span className="cms-card-title">
              <Clock size={18} color="var(--hl-accent)" /> Tracked Routes
            </span>
          </div>
          <div className="cms-metric-num">{analytics.pageViews.length}</div>
          <div className="cms-metric-label">Distinct pages visited</div>
        </div>

        <div className="cms-card">
          <div className="cms-card-header">
            <span className="cms-card-title">
              <TrendingUp size={18} color="var(--hl-accent)" /> Project Views
            </span>
          </div>
          <div className="cms-metric-num">
            {analytics.topProjects.reduce((s, p) => s + p.views, 0).toLocaleString()}
          </div>
          <div className="cms-metric-label">Case study opens</div>
        </div>
      </div>

      {/* Traffic Trend Chart */}
      <div className="cms-card" style={{ marginTop: "1.5rem" }}>
        <div className="cms-card-header">
          <span className="cms-card-title">
            <Activity size={18} color="var(--hl-accent)" /> Daily Traffic ({timeRange.toUpperCase()})
          </span>
        </div>
        {points.length === 0 ? (
          <p style={{ color: "var(--hl-muted)", fontSize: "0.9rem", padding: "2rem 0", textAlign: "center" }}>
            No page views recorded yet for this range. Visit public routes to populate live metrics.
          </p>
        ) : (
          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 24}`} style={{ width: "100%", height: 200 }}>
              {areaD && <path d={areaD} fill="rgba(117, 197, 222, 0.15)" />}
              {pathD && (
                <path d={pathD} fill="none" stroke="var(--hl-accent)" strokeWidth={2.5} />
              )}
              {points.map((pt) => (
                <g key={pt.date}>
                  <circle cx={pt.x} cy={pt.y} r={4} fill="var(--hl-accent)" />
                  <title>{`${pt.date}: ${pt.views} views, ${pt.visitors} visitors`}</title>
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>

      {/* Breakdowns */}
      <div className="cms-grid-2" style={{ marginTop: "1.5rem" }}>
        <div className="cms-card">
          <div className="cms-card-header">
            <span className="cms-card-title">
              <Globe size={18} color="var(--hl-accent)" /> Traffic Sources
            </span>
          </div>
          {analytics.trafficSources.length === 0 ? (
            <p style={{ color: "var(--hl-muted)", fontSize: "0.85rem" }}>No traffic sources yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {analytics.trafficSources.map((src) => (
                <div key={src.source}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: 4 }}>
                    <span>{src.source}</span>
                    <span>{src.count} ({src.percentage}%)</span>
                  </div>
                  <div style={{ height: 6, background: "var(--hl-bg-elevated)", borderRadius: 4 }}>
                    <div style={{ height: "100%", width: `${src.percentage}%`, background: "var(--hl-accent)", borderRadius: 4 }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cms-card">
          <div className="cms-card-header">
            <span className="cms-card-title">
              <Smartphone size={18} color="var(--hl-accent)" /> Devices &amp; Top Projects
            </span>
          </div>
          {analytics.deviceStats.length === 0 && analytics.topProjects.length === 0 ? (
            <p style={{ color: "var(--hl-muted)", fontSize: "0.85rem" }}>No device or project views yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {analytics.deviceStats.map((d) => (
                <div key={d.device} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                  <span>{d.device}</span>
                  <strong>{d.percentage}%</strong>
                </div>
              ))}
              {analytics.topProjects.length > 0 && (
                <div style={{ borderTop: "1px solid var(--hl-line)", paddingTop: "0.75rem", marginTop: "0.25rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", color: "var(--hl-muted)", marginBottom: 6 }}>
                    <Layers size={14} /> Most Viewed Projects
                  </div>
                  {analytics.topProjects.slice(0, 5).map((p) => (
                    <div key={p.title} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: 4 }}>
                      <span>{p.title}</span>
                      <span>{p.views} views</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
