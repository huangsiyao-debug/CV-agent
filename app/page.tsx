'use client'

import { Sidebar } from '@/components/cv-agent/sidebar'
import { ConfigPanel } from '@/components/cv-agent/config-panel'
import { PlanPanel } from '@/components/cv-agent/plan-panel'
import { CodePanel } from '@/components/cv-agent/code-panel'
import { MonitorPanel } from '@/components/cv-agent/monitor-panel'
import { AnalysisPanel } from '@/components/cv-agent/analysis-panel'
import { ExperimentsPanel } from '@/components/cv-agent/experiments-panel'
import { useCVAgentStore } from '@/lib/store'
import { ScrollArea } from '@/components/ui/scroll-area'

export default function CVAgentPage() {
  const { activeTab } = useCVAgentStore()
  
  const renderContent = () => {
    switch (activeTab) {
      case 'config':
        return <ConfigPanel />
      case 'plan':
        return <PlanPanel />
      case 'code':
        return <CodePanel />
      case 'monitor':
        return <MonitorPanel />
      case 'analysis':
        return <AnalysisPanel />
      case 'experiments':
        return <ExperimentsPanel />
      default:
        return <ConfigPanel />
    }
  }
  
  const getTabTitle = () => {
    switch (activeTab) {
      case 'config':
        return '项目配置'
      case 'plan':
        return '训练方案'
      case 'code':
        return '生成代码'
      case 'monitor':
        return '训练监控'
      case 'analysis':
        return '结果分析'
      case 'experiments':
        return '实验记录'
      default:
        return '项目配置'
    }
  }
  
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-14 border-b border-border flex items-center px-6 bg-card/50">
          <h1 className="text-lg font-semibold text-foreground">{getTabTitle()}</h1>
        </header>
        
        {/* Content */}
        <ScrollArea className="flex-1">
          <div className="p-6 max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </ScrollArea>
      </main>
    </div>
  )
}
