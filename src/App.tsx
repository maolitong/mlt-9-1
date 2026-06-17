import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import useSeoStore from "@/store/useSeoStore";

import Dashboard from "@/pages/Dashboard";
import Keywords from "@/pages/Keywords";
import Rankings from "@/pages/Rankings";
import Traffic from "@/pages/Traffic";
import Opportunities from "@/pages/Opportunities";
import Health from "@/pages/Health";
import Alerts from "@/pages/Alerts";
import Reports from "@/pages/Reports";
import DataSource from "@/pages/DataSource";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "总览仪表盘", subtitle: "SEO 核心指标概览" },
  "/keywords": { title: "关键词分析", subtitle: "展示、点击、CTR 与排名分析" },
  "/rankings": { title: "排名监控", subtitle: "关键词排名趋势与变动追踪" },
  "/traffic": { title: "流量来源", subtitle: "渠道分布与落地页表现" },
  "/opportunities": { title: "内容机会", subtitle: "高潜力关键词与优化建议" },
  "/health": { title: "技术健康", subtitle: "抓取错误与收录状态监控" },
  "/alerts": { title: "预警中心", subtitle: "异常波动与风险预警" },
  "/reports": { title: "报告导出", subtitle: "生成 PDF / CSV 分析报告" },
  "/data-source": { title: "数据接入", subtitle: "管理数据源与上传 CSV" },
};

function AppContent() {
  const location = useLocation();
  const { dataset, loadStubData, dateRange, setDateRange } = useSeoStore();

  useEffect(() => {
    loadStubData();
  }, []);

  const pageInfo = pageTitles[location.pathname] || {
    title: "SEO 分析",
    subtitle: "",
  };

  const alertCount = dataset?.alerts?.length || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar alertCount={alertCount} />

      <div className="ml-64 min-h-screen">
        <Header
          title={pageInfo.title}
          subtitle={pageInfo.subtitle}
          dateRange={dateRange}
        />

        <main className="pb-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/keywords" element={<Keywords />} />
            <Route path="/rankings" element={<Rankings />} />
            <Route path="/traffic" element={<Traffic />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route path="/health" element={<Health />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/data-source" element={<DataSource />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
