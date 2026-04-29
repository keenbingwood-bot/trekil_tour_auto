"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface DashboardData {
  totalContent: number;
  publishedContent: number;
  totalViews: number;
  totalFollowers: number;
  totalEngagement: number;
  cycleCount: number;
  activeStrategies: number;
  recentActivity: { action: string; detail: string; timestamp: string; type: string }[];
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isEvolving, setIsEvolving] = useState(false);
  const [status, setStatus] = useState<string>("initializing");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      const res = await fetch("/api/analyze");
      const result = await res.json();
      if (result.success) {
        setData(result.data);
        setStatus("ready");
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setStatus("error");
    }
  }

  async function toggleEvolution() {
    try {
      if (isEvolving) {
        await fetch("/api/analyze?action=stop", { method: "POST" });
        setIsEvolving(false);
        setStatus("stopped");
      } else {
        await fetch("/api/analyze?action=start", { method: "POST" });
        setIsEvolving(true);
        setStatus("evolving");
      }
    } catch (err) {
      console.error("Evolution toggle error:", err);
    }
  }

  return (
    <main className="min-h-screen p-4 md:p-8">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-emerald-300 bg-clip-text text-transparent">
              ChinaTravel AI Studio
            </h1>
            <p className="text-slate-400 mt-1">AI驱动的中国文旅内容海外分发矩阵</p>
          </div>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${isEvolving ? 'border-teal-500/50 evolving' : 'border-slate-600'}`}>
              <div className={`w-2 h-2 rounded-full ${isEvolving ? 'bg-teal-400' : 'bg-slate-500'}`} />
              <span className="text-sm text-slate-300">
                {isEvolving ? '自进化运行中' : '自进化已停止'}
              </span>
            </div>
            <button onClick={toggleEvolution} className="glow-button text-sm">
              {isEvolving ? '停止进化' : '启动进化'}
            </button>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <section className="max-w-7xl mx-auto mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <StatCard label="总内容" value={data?.totalContent ?? 0} />
          <StatCard label="已发布" value={data?.publishedContent ?? 0} />
          <StatCard label="总播放量" value={data?.totalViews ?? 0} format="number" />
          <StatCard label="总粉丝" value={data?.totalFollowers ?? 0} format="number" />
          <StatCard label="总互动" value={data?.totalEngagement ?? 0} format="number" />
          <StatCard label="进化周期" value={data?.cycleCount ?? 0} />
        </div>
      </section>

      {/* Main Content Area */}
      <section className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Navigation Cards */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NavCard
                title="内容管理"
                description="管理视频素材和内容库"
                href="/dashboard"
                icon="🎬"
              />
              <NavCard
                title="AI工坊"
                description="AI内容生成与文化适配"
                href="/dashboard"
                icon="🤖"
              />
              <NavCard
                title="发布管理"
                description="多平台分发与排期"
                href="/dashboard"
                icon="📤"
              />
              <NavCard
                title="数据分析"
                description="表现追踪与策略优化"
                href="/dashboard"
                icon="📊"
              />
            </div>
          </div>

          {/* Activity Feed */}
          <div className="glass-card p-4">
            <h2 className="text-lg font-semibold text-slate-200 mb-4">最近活动</h2>
            <div className="space-y-3">
              {data?.recentActivity?.slice(0, 5).map((activity, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                    activity.type === 'success' ? 'bg-green-400' :
                    activity.type === 'error' ? 'bg-red-400' :
                    activity.type === 'warning' ? 'bg-yellow-400' : 'bg-blue-400'
                  }`} />
                  <div>
                    <p className="text-slate-300">{activity.action}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{activity.detail}</p>
                  </div>
                </div>
              )) || (
                <p className="text-slate-500 text-sm">暂无活动记录</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="max-w-7xl mx-auto mt-8">
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-slate-200 mb-4">快捷操作</h2>
          <div className="flex flex-wrap gap-3">
            <ActionButton label="新建内容" />
            <ActionButton label="AI生成文案" />
            <ActionButton label="批量发布" />
            <ActionButton label="运行进化循环" onClick={toggleEvolution} />
          </div>
        </div>
      </section>

      {/* Footer Status */}
      <footer className="max-w-7xl mx-auto mt-12 text-center text-slate-600 text-xs">
        <p>ChinaTravel AI Studio — 自进化内容分发系统 v0.1</p>
        <p className="mt-1">
          Status: {status} |
          Cycle: {data?.cycleCount || 0} |
          Strategies: {data?.activeStrategies || 0}
        </p>
      </footer>
    </main>
  );
}

function StatCard({ label, value, format }: { label: string; value: number; format?: string }) {
  const displayValue = format === 'number'
    ? value >= 10000 ? `${(value / 10000).toFixed(1)}万` : value.toLocaleString()
    : value;

  return (
    <div className="stat-card">
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      <p className="text-2xl font-bold text-white">{displayValue}</p>
    </div>
  );
}

function NavCard({ title, description, href, icon }: { title: string; description: string; href: string; icon: string }) {
  return (
    <Link href={href}>
      <div className="glass-card p-5 hover:border-teal-500/50 transition-all duration-300 cursor-pointer group">
        <span className="text-2xl mb-2 block">{icon}</span>
        <h3 className="font-semibold text-slate-200 group-hover:text-teal-400 transition-colors">{title}</h3>
        <p className="text-slate-500 text-sm mt-1">{description}</p>
      </div>
    </Link>
  );
}

function ActionButton({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="px-4 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 text-sm transition-all border border-slate-600/50 hover:border-teal-500/30">
      {label}
    </button>
  );
}
