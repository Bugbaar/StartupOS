import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchDashboardData } from '../features/dashboardSlice';
import { Link } from 'react-router-dom';
import {
  Rocket,
  CheckSquare,
  Lightbulb,
  Milestone,
  ArrowRight,
  Loader,
  Activity,
  TrendingUp,
  Building,
  Target,
  Award
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentStartup } = useAppSelector((state) => state.startup);
  const { data: dashboard, isLoading } = useAppSelector((state) => state.dashboard);

  // Interactive Hover States for Charts
  const [hoveredTaskSlice, setHoveredTaskSlice] = useState<string | null>(null);
  const [hoveredIdeaBar, setHoveredIdeaBar] = useState<number | null>(null);

  useEffect(() => {
    if (currentStartup) {
      dispatch(fetchDashboardData(currentStartup._id));
    }
  }, [currentStartup, dispatch]);

  const getHealthBand = (score: number) => {
    if (score < 40) return { label: 'Critical', color: 'text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-950 bg-rose-50/50 dark:bg-rose-950/10', stroke: '#EF4444', glow: 'shadow-rose-500/20' };
    if (score < 60) return { label: 'Needs Attention', color: 'text-amber-655 dark:text-amber-405 border-amber-250 dark:border-amber-950 bg-amber-50/50 dark:bg-amber-950/10', stroke: '#F59E0B', glow: 'shadow-amber-500/20' };
    if (score < 80) return { label: 'Good', color: 'text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-950 bg-indigo-50/50 dark:bg-indigo-950/10', stroke: '#6366F1', glow: 'shadow-indigo-500/20' };
    return { label: 'Excellent', color: 'text-emerald-700 dark:text-emerald-450 border-emerald-250 dark:border-emerald-950 bg-emerald-50/50 dark:bg-emerald-950/10', stroke: '#10B981', glow: 'shadow-emerald-500/20' };
  };

  const getTaskBadgeClass = (status: string) => {
    switch (status) {
      case 'DONE':
        return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900';
      case 'IN_PROGRESS':
        return 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900';
      case 'TODO':
        return 'bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-zinc-800';
      default:
        return 'bg-slate-50 dark:bg-zinc-900 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-zinc-800';
    }
  };

  const getIdeaBadgeClass = (status: string) => {
    switch (status) {
      case 'VALIDATED':
        return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-150 dark:border-emerald-900';
      case 'VALIDATING':
        return 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-150 dark:border-amber-900';
      case 'REJECTED':
        return 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-455 border-rose-100 dark:border-rose-900';
      default:
        return 'bg-slate-50 dark:bg-zinc-900 text-slate-650 dark:text-slate-350 border-slate-200 dark:border-zinc-800';
    }
  };

  if (!currentStartup) {
    return (
      <div className="bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-zinc-800 p-12 text-center transition-colors">
        <Rocket className="h-16 w-16 text-slate-350 mx-auto mb-4 animate-pulse" />
        <h3 className="text-xl font-bold text-slate-905 dark:text-white">No startup workspace loaded</h3>
        <p className="text-sm text-slate-500 mt-2">Create or select a startup workspace to view operational insights.</p>
      </div>
    );
  }

  if (isLoading && !dashboard) {
    return (
      <div className="flex flex-col justify-center items-center py-32 space-y-4">
        <Loader className="animate-spin h-10 w-10 text-indigo-650" />
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Aggregating workspace telemetry...</p>
      </div>
    );
  }

  const score = dashboard?.healthScore || 0;
  const band = getHealthBand(score);

  // SVG Circle Constants for overall gauge
  const radius = 55;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Task Status Distribution calculations
  const statusCounts = dashboard?.taskStatusCounts || { BACKLOG: 0, TODO: 0, IN_PROGRESS: 0, DONE: 0 };
  const totalTasks = statusCounts.BACKLOG + statusCounts.TODO + statusCounts.IN_PROGRESS + statusCounts.DONE;
  
  // Custom Donut Chart data definition
  const donutData = [
    { label: 'Backlog', value: statusCounts.BACKLOG, color: '#94A3B8', hoverColor: '#64748B', bgClass: 'bg-slate-400' },
    { label: 'To Do', value: statusCounts.TODO, color: '#6366F1', hoverColor: '#4F46E5', bgClass: 'bg-indigo-500' },
    { label: 'In Progress', value: statusCounts.IN_PROGRESS, color: '#F59E0B', hoverColor: '#D97706', bgClass: 'bg-amber-500' },
    { label: 'Done', value: statusCounts.DONE, color: '#10B981', hoverColor: '#059669', bgClass: 'bg-emerald-500' },
  ];

  // Donut SVG constants
  const donutRadius = 60;
  const donutCirc = 2 * Math.PI * donutRadius;
  let accumulatedPercent = 0;

  // Idea Validation Bar chart calculations
  const ideaScores = dashboard?.ideaValidationScores || [];
  const maxBarHeight = 130;
  const barChartWidth = 480;
  const barChartHeight = 200;
  const chartPadding = { left: 35, right: 15, top: 25, bottom: 40 };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Premium Startup Header Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 dark:from-black dark:via-zinc-950 dark:to-black rounded-3xl p-8 text-white shadow-xl border border-slate-800/80 dark:border-zinc-800/60 transition-all duration-300">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.15),transparent)] pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text bg-gradient-to-r from-white via-slate-100 to-indigo-200">
              {currentStartup.name}
            </h1>
            {currentStartup.tagline && (
              <p className="text-slate-300 text-sm max-w-xl leading-relaxed">{currentStartup.tagline}</p>
            )}
          </div>
          <div className="flex items-center shrink-0">
            <Link
              to="/app/settings/startup"
              className="px-6 py-2.5 bg-white hover:bg-slate-50 text-slate-900 hover:text-slate-950 text-xs font-extrabold uppercase tracking-wider rounded-full transition-all duration-200 shadow-sm hover:shadow-md focus:outline-hidden whitespace-nowrap shrink-0"
            >
              Startup Profile
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Counters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI: Health Score Card */}
        <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md transition-all duration-300 group">
          <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">
            Startup Health
          </h3>
          <div className="relative flex items-center justify-center">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-slate-100 dark:stroke-zinc-800/60"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke={band.stroke}
                strokeWidth="9"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white group-hover:scale-105 transition-transform duration-200 inline-block">
                {score}
              </span>
              <span className="text-slate-400 dark:text-slate-550 text-xs">/100</span>
            </div>
          </div>
          <span className={`mt-3 px-3 py-0.5 rounded-full text-[10px] font-bold border tracking-wide uppercase ${band.color}`}>
            {band.label}
          </span>
        </div>

        {/* KPI: Active Tasks */}
        <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300 group">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Active Execution
              </h3>
              <p className="text-4xl font-extrabold text-slate-900 dark:text-white pt-1">
                {dashboard?.activeTasks || 0}
              </p>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-950/30 p-2.5 rounded-xl text-indigo-650 dark:text-indigo-400 group-hover:scale-110 transition-transform duration-300">
              <CheckSquare className="h-6 w-6" />
            </div>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-zinc-900 mt-2">
            <p className="text-xs text-slate-500 dark:text-slate-450 mb-2">Backlog & current sprint tasks</p>
            <Link to="/app/tasks" className="text-xs font-bold text-indigo-650 dark:text-indigo-400 inline-flex items-center hover:translate-x-1 transition-transform">
              <span>Go to board</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Link>
          </div>
        </div>

        {/* KPI: Ideas Count */}
        <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-855 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300 group">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Ideas Logged
              </h3>
              <p className="text-4xl font-extrabold text-slate-900 dark:text-white pt-1">
                {dashboard?.ideasCount || 0}
              </p>
            </div>
            <div className="bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-xl text-amber-500 group-hover:scale-110 transition-transform duration-300">
              <Lightbulb className="h-6 w-6" />
            </div>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-zinc-900 mt-2">
            <p className="text-xs text-slate-500 dark:text-slate-450 mb-2">{dashboard?.validatingIdeas || 0} validation loops active</p>
            <Link to="/app/ideas" className="text-xs font-bold text-indigo-650 dark:text-indigo-400 inline-flex items-center hover:translate-x-1 transition-transform">
              <span>Explore ideas</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Link>
          </div>
        </div>

        {/* KPI: Milestones */}
        <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-855 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300 group">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Milestones
              </h3>
              <div className="flex items-baseline space-x-1 pt-1">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                  {dashboard?.milestones.completed || 0}
                </span>
                <span className="text-slate-400 dark:text-slate-550 text-sm font-semibold">/ {dashboard?.milestones.total || 0}</span>
              </div>
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-950/30 p-2.5 rounded-xl text-emerald-650 dark:text-emerald-450 group-hover:scale-110 transition-transform duration-300">
              <Milestone className="h-6 w-6" />
            </div>
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-zinc-900 mt-2">
            <p className="text-xs text-slate-500 dark:text-slate-450 mb-2">Overall execution progress</p>
            <Link to="/app/roadmap" className="text-xs font-bold text-indigo-650 dark:text-indigo-400 inline-flex items-center hover:translate-x-1 transition-transform">
              <span>View roadmap</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Charts & Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Health Breakdown Panel */}
        <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-2xl p-6 shadow-sm flex flex-col justify-between lg:col-span-1">
          <div>
            <h3 className="text-sm font-bold text-slate-805 dark:text-white uppercase tracking-wider flex items-center mb-6">
              <Activity className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400 mr-2 shrink-0" />
              <span>Health Score Metrics</span>
            </h3>
            {dashboard?.healthBreakdown ? (
              <div className="space-y-4">
                {[
                  { label: 'Task Completion', weight: '30%', val: dashboard.healthBreakdown.taskScore, color: 'bg-indigo-650 dark:bg-indigo-500' },
                  { label: 'Milestone Progress', weight: '25%', val: dashboard.healthBreakdown.milestoneScore, color: 'bg-emerald-500 dark:bg-emerald-500' },
                  { label: 'Idea Validation', weight: '20%', val: dashboard.healthBreakdown.ideaScore, color: 'bg-amber-500 dark:bg-amber-500' },
                  { label: 'Profile Completion', weight: '15%', val: dashboard.healthBreakdown.kpiScore, color: 'bg-sky-500 dark:bg-sky-550' },
                  { label: 'Team Activity', weight: '10%', val: dashboard.healthBreakdown.teamScore, color: 'bg-rose-500 dark:bg-rose-550' },
                ].map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-705 dark:text-slate-350">
                        {item.label} <span className="text-[10px] text-slate-400 font-normal">({item.weight})</span>
                      </span>
                      <span className="font-bold text-slate-905 dark:text-white">{item.val}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-zinc-850 rounded-full h-2 overflow-hidden">
                      <div
                        className={`${item.color} h-2 rounded-full transition-all duration-700`}
                        style={{ width: `${item.val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-400 text-xs">Breakdown data not available.</div>
            )}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-zinc-900/50 p-3 rounded-lg border border-slate-100 dark:border-zinc-900/80 mt-6 leading-relaxed">
            * Health metrics are dynamically weighed according to execution speed, verified assumptions, and workspace completion.
          </div>
        </div>

        {/* Task Distribution Donut Chart */}
        <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-808 dark:text-white uppercase tracking-wider flex items-center mb-2">
              <CheckSquare className="h-4.5 w-4.5 text-indigo-655 dark:text-indigo-400 mr-2 shrink-0" />
              <span>Task Distribution</span>
            </h3>
            <p className="text-xs text-slate-450 dark:text-slate-450 mb-6">Status density of startup action items</p>

            <div className="flex flex-col items-center justify-center py-2">
              {totalTasks === 0 ? (
                <div className="flex flex-col items-center justify-center h-40">
                  <svg className="w-36 h-36">
                    <circle cx="72" cy="72" r={donutRadius} fill="none" className="stroke-slate-100 dark:stroke-zinc-800" strokeWidth="18" />
                  </svg>
                  <p className="text-[11px] text-slate-404 mt-2 font-medium">No actions logged yet</p>
                </div>
              ) : (
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-40 h-40 transform -rotate-90">
                    {donutData.map((slice) => {
                      if (slice.value === 0) return null;
                      const segmentLength = (slice.value / totalTasks) * donutCirc;
                      const dashOffset = -accumulatedPercent;
                      accumulatedPercent += segmentLength;

                      const isHovered = hoveredTaskSlice === slice.label;

                      return (
                        <circle
                          key={slice.label}
                          cx="80"
                          cy="80"
                          r={donutRadius}
                          fill="none"
                          stroke={isHovered ? slice.hoverColor : slice.color}
                          strokeWidth={isHovered ? 20 : 16}
                          strokeDasharray={`${segmentLength} ${donutCirc}`}
                          strokeDashoffset={dashOffset}
                          onMouseEnter={() => setHoveredTaskSlice(slice.label)}
                          onMouseLeave={() => setHoveredTaskSlice(null)}
                          className="transition-all duration-200 cursor-pointer"
                        />
                      );
                    })}
                  </svg>
                  <div className="absolute text-center pointer-events-none">
                    <span className="text-2xl font-black text-slate-905 dark:text-white">{totalTasks}</span>
                    <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Tasks</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-6 border-t border-slate-100 dark:border-zinc-900 mt-4">
            {donutData.map((slice) => (
              <div
                key={slice.label}
                onMouseEnter={() => setHoveredTaskSlice(slice.label)}
                onMouseLeave={() => setHoveredTaskSlice(null)}
                className={`flex items-center space-x-2 p-1.5 rounded-lg border transition-all duration-200 cursor-pointer ${
                  hoveredTaskSlice === slice.label
                    ? 'border-indigo-200 dark:border-indigo-900 bg-indigo-50/30 dark:bg-indigo-950/10'
                    : 'border-transparent'
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${slice.bgClass} shrink-0`} />
                <div className="flex justify-between w-full text-[11px] font-semibold">
                  <span className="text-slate-600 dark:text-slate-400">{slice.label}</span>
                  <span className="text-slate-900 dark:text-white font-bold">
                    {slice.value} ({totalTasks > 0 ? Math.round((slice.value / totalTasks) * 100) : 0}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Idea Validation Bar Chart */}
        <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-805 dark:text-white uppercase tracking-wider flex items-center mb-2">
              <Lightbulb className="h-4.5 w-4.5 text-amber-500 mr-2 shrink-0" />
              <span>Assumptions Validation</span>
            </h3>
            <p className="text-xs text-slate-450 dark:text-slate-450 mb-6">Validation scores of tracked product concepts</p>

            <div className="w-full">
              {ideaScores.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-44 text-slate-400 text-xs">
                  No ideas captured.
                </div>
              ) : (
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${barChartWidth} ${barChartHeight}`}
                    className="w-full min-w-[340px] h-44"
                  >
                    {/* Gridlines */}
                    {[0, 25, 50, 75, 100].map((level) => {
                      const y =
                        chartPadding.top +
                        (1 - level / 100) * (barChartHeight - chartPadding.top - chartPadding.bottom);
                      return (
                        <g key={level}>
                          <line
                            x1={chartPadding.left}
                            y1={y}
                            x2={barChartWidth - chartPadding.right}
                            y2={y}
                            className="stroke-slate-100 dark:stroke-zinc-900"
                            strokeWidth="1"
                            strokeDasharray="4 4"
                          />
                          <text
                            x={chartPadding.left - 8}
                            y={y + 4}
                            textAnchor="end"
                            className="fill-slate-400 dark:fill-slate-550 text-[9px] font-bold"
                          >
                            {level}
                          </text>
                        </g>
                      );
                    })}

                    {/* Bars */}
                    {ideaScores.map((idea, index) => {
                      const chartAreaWidth = barChartWidth - chartPadding.left - chartPadding.right;
                      const colWidth = chartAreaWidth / ideaScores.length;
                      const barWidth = colWidth * 0.55;
                      const x = chartPadding.left + index * colWidth + (colWidth - barWidth) / 2;

                      const val = idea.validationScore || 0;
                      const barHeight =
                        (val / 100) * (barChartHeight - chartPadding.top - chartPadding.bottom);
                      const y = barChartHeight - chartPadding.bottom - barHeight;

                      const isHovered = hoveredIdeaBar === index;

                      // Fill color mapping by status
                      let barColor = 'fill-indigo-500 dark:fill-indigo-500';
                      if (idea.status === 'VALIDATED') barColor = 'fill-emerald-500 dark:fill-emerald-450';
                      if (idea.status === 'VALIDATING') barColor = 'fill-amber-500 dark:fill-amber-450';
                      if (idea.status === 'REJECTED') barColor = 'fill-rose-500 dark:fill-rose-455';

                      return (
                        <g key={idea._id || index}>
                          {/* Hover indicator background */}
                          <rect
                            x={chartPadding.left + index * colWidth + 4}
                            y={chartPadding.top}
                            width={colWidth - 8}
                            height={barChartHeight - chartPadding.top - chartPadding.bottom}
                            className="fill-slate-50/0 dark:fill-zinc-900/0 hover:fill-slate-50/40 dark:hover:fill-zinc-900/40 transition-colors cursor-pointer"
                            onMouseEnter={() => setHoveredIdeaBar(index)}
                            onMouseLeave={() => setHoveredIdeaBar(null)}
                          />

                          {/* Value tag */}
                          <text
                            x={x + barWidth / 2}
                            y={y - 6}
                            textAnchor="middle"
                            className={`text-[9px] font-extrabold transition-all duration-200 ${
                              isHovered ? 'fill-slate-900 dark:fill-white scale-105' : 'fill-slate-550 dark:fill-slate-450'
                            }`}
                          >
                            {val}
                          </text>

                          {/* Actual bar rect */}
                          <rect
                            x={x}
                            y={y}
                            width={barWidth}
                            height={Math.max(barHeight, 2)}
                            rx="3"
                            className={`${barColor} transition-all duration-350 cursor-pointer`}
                            onMouseEnter={() => setHoveredIdeaBar(index)}
                            onMouseLeave={() => setHoveredIdeaBar(null)}
                          />

                          {/* Truncated Title Label */}
                          <text
                            x={x + barWidth / 2}
                            y={barChartHeight - 20}
                            textAnchor="middle"
                            transform={`rotate(-15, ${x + barWidth / 2}, ${barChartHeight - 20})`}
                            className="fill-slate-550 dark:fill-slate-400 text-[8.5px] font-bold"
                          >
                            {idea.title.length > 9 ? `${idea.title.slice(0, 8)}…` : idea.title}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 text-[10px] text-slate-405 dark:text-slate-500 bg-slate-50 dark:bg-zinc-900/50 p-2 rounded-lg mt-4">
            <span className="font-bold uppercase shrink-0">Scale:</span>
            <span className="truncate">0 (Raw Concept) to 100 (Fully Validated MVP)</span>
          </div>
        </div>

      </div>

      {/* Activity Timelines and Feeds Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Tasks list */}
        <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-2xl p-6 shadow-sm space-y-5 transition-colors">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-900 pb-3">
            <h3 className="text-sm font-bold text-slate-805 dark:text-white uppercase tracking-wider flex items-center">
              <CheckSquare className="h-4.5 w-4.5 text-indigo-650 dark:text-indigo-400 mr-2" />
              <span>Sprint Task Log</span>
            </h3>
            <Link to="/app/tasks" className="text-xs font-bold text-indigo-650 dark:text-indigo-400 hover:underline">
              Task Board
            </Link>
          </div>

          <div className="space-y-3">
            {!dashboard?.recentTasks || dashboard.recentTasks.length === 0 ? (
              <div className="text-center py-10 text-slate-405 dark:text-slate-500 text-xs">
                No active sprint tasks found. Add a task to initiate execution!
              </div>
            ) : (
              dashboard.recentTasks.map((t) => (
                <div
                  key={t._id}
                  className="flex justify-between items-center text-xs p-3 rounded-xl border border-slate-100 dark:border-zinc-900 bg-slate-50/50 dark:bg-zinc-900/20 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
                >
                  <div className="truncate max-w-[65%] font-semibold text-slate-800 dark:text-white">
                    {t.title}
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    {t.priority !== 'MEDIUM' && (
                      <span className="text-[9px] font-bold text-slate-400 uppercase">{t.priority}</span>
                    )}
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold border tracking-wider uppercase ${getTaskBadgeClass(t.status)}`}>
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Ideas list */}
        <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-850 rounded-2xl p-6 shadow-sm space-y-5 transition-colors">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-900 pb-3">
            <h3 className="text-sm font-bold text-slate-805 dark:text-white uppercase tracking-wider flex items-center">
              <Lightbulb className="h-4.5 w-4.5 text-amber-500 mr-2" />
              <span>Assumptions Activity</span>
            </h3>
            <Link to="/app/ideas" className="text-xs font-bold text-indigo-655 dark:text-indigo-400 hover:underline">
              Idea Lab
            </Link>
          </div>

          <div className="space-y-3">
            {!dashboard?.recentIdeas || dashboard.recentIdeas.length === 0 ? (
              <div className="text-center py-10 text-slate-405 dark:text-slate-500 text-xs">
                No active concepts logged. Capture your first startup assumptions!
              </div>
            ) : (
              dashboard.recentIdeas.map((i) => (
                <div
                  key={i._id}
                  className="flex justify-between items-center text-xs p-3 rounded-xl border border-slate-100 dark:border-zinc-900 bg-slate-50/50 dark:bg-zinc-900/20 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
                >
                  <div className="truncate max-w-[65%] font-semibold text-slate-805 dark:text-white">
                    {i.title}
                  </div>
                  <div className="flex items-center space-x-3 shrink-0">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550">
                      Score: <span className="text-slate-700 dark:text-white">{i.validationScore || 0}</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold border tracking-wider uppercase ${getIdeaBadgeClass(i.status)}`}>
                      {i.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default DashboardPage;
