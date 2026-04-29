"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ContentItem {
  id: string;
  title: string;
  category: string;
  status: string;
  tags: string[];
  createdAt: string;
}

interface EvolutionRecord {
  id: string;
  title: string;
  description: string;
  type: string;
  impact: string;
  timestamp: string;
}

interface Strategy {
  id: string;
  name: string;
  category: string;
  platform: string;
  avgPerformance: number;
  formula: string;
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'content' | 'evolution' | 'strategies'>('content');
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [evolutions, setEvolutions] = useState<EvolutionRecord[]>([]);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/data?type=contents').then(r => r.json()),
      fetch('/api/data?type=evolutions').then(r => r.json()),
      fetch('/api/data?type=strategies').then(r => r.json()),
    ]).then(([c, e, s]) => {
      if (c.success) setContents(c.data);
      if (e.success) setEvolutions(e.data);
      if (s.success) setStrategies(s.data);
      setLoading(false);
    }).catch(err => {
      console.error('Dashboard data fetch error:', err);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-400 animate-pulse">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <header className="max-w-7xl mx-auto mb-8">
        <Link href="/" className="text-teal-400 hover:text-teal-300 text-sm mb-2 block">
          &larr; 返回首页
        </Link>
        <h1 className="text-2xl font-bold text-white">管理控制台</h1>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex gap-1 bg-slate-800/50 rounded-lg p-1 w-fit">
          {(['content', 'evolution', 'strategies'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'content' ? '内容管理' : tab === 'evolution' ? '进化记录' : '策略库'}
            </button>
          ))}
        </div>
      </div>

      {/* Content Tab */}
      {activeTab === 'content' && (
        <div className="max-w-7xl mx-auto">
          <div className="glass-card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left p-4 text-slate-400 text-sm">标题</th>
                  <th className="text-left p-4 text-slate-400 text-sm">分类</th>
                  <th className="text-left p-4 text-slate-400 text-sm">状态</th>
                  <th className="text-left p-4 text-slate-400 text-sm">标签</th>
                  <th className="text-left p-4 text-slate-400 text-sm">创建时间</th>
                </tr>
              </thead>
              <tbody>
                {contents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      暂无内容数据。使用管线创建内容后，数据将在此处显示。
                    </td>
                  </tr>
                ) : (
                  contents.map((item, i) => (
                    <tr key={item.id} className={`border-b border-slate-700/50 ${i % 2 === 0 ? 'bg-slate-800/20' : ''}`}>
                      <td className="p-4 text-slate-200 max-w-xs truncate">{item.title}</td>
                      <td className="p-4"><span className="text-xs text-teal-400">{item.category}</span></td>
                      <td className="p-4"><span className={`status-badge ${item.status}`}>{item.status}</span></td>
                      <td className="p-4">
                        <div className="flex gap-1 flex-wrap">
                          {(item.tags || []).slice(0, 3).map(t => (
                            <span key={t} className="text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-300">{t}</span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-slate-400 text-sm">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Evolution Tab */}
      {activeTab === 'evolution' && (
        <div className="max-w-7xl mx-auto">
          <div className="grid gap-4">
            {evolutions.length === 0 ? (
              <div className="glass-card p-8 text-center text-slate-500">
                暂无进化记录。启动自进化循环后，系统将自动分析数据并优化策略。
              </div>
            ) : (
              evolutions.map((evo, i) => (
                <div key={evo.id} className={`glass-card p-4 border-l-4 ${
                  evo.impact === 'high' ? 'border-l-teal-500' :
                  evo.impact === 'medium' ? 'border-l-yellow-500' :
                  'border-l-slate-500'
                }`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-slate-200 font-medium">{evo.title}</h3>
                      <p className="text-slate-400 text-sm mt-1">{evo.description}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      evo.type === 'insight' ? 'bg-blue-500/20 text-blue-300' :
                      evo.type === 'optimization' ? 'bg-green-500/20 text-green-300' :
                      evo.type === 'failure' ? 'bg-red-500/20 text-red-300' :
                      'bg-slate-500/20 text-slate-300'
                    }`}>
                      {evo.type}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-2">
                    {new Date(evo.timestamp).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Strategies Tab */}
      {activeTab === 'strategies' && (
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-4">
            {strategies.length === 0 ? (
              <div className="md:col-span-2 glass-card p-8 text-center text-slate-500">
                暂无内容策略。系统将在进化循环中自动生成策略。
              </div>
            ) : (
              strategies.map(s => (
                <div key={s.id} className="glass-card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-slate-200 font-medium">{s.name}</h3>
                    <span className={`text-sm font-medium ${
                      s.avgPerformance > 5 ? 'text-green-400' :
                      s.avgPerformance > 2 ? 'text-yellow-400' : 'text-slate-400'
                    }`}>
                      {s.avgPerformance.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex gap-2 mb-3">
                    <span className="text-xs px-2 py-0.5 rounded bg-teal-500/20 text-teal-300">{s.category}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">{s.platform}</span>
                  </div>
                  <p className="text-slate-400 text-sm">{s.formula}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
