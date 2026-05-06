'use client'

import { 
  Settings, 
  Code, 
  Activity, 
  BarChart3, 
  FileCode,
  FolderOpen,
  Cpu,
  Layers,
  FlaskConical,
  History,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCVAgentStore, AgentStatus } from '@/lib/store'

const menuItems = [
  { id: 'config', label: '项目配置', icon: Settings },
  { id: 'plan', label: '训练方案', icon: FileCode },
  { id: 'code', label: '生成代码', icon: Code },
  { id: 'monitor', label: '训练监控', icon: Activity },
  { id: 'analysis', label: '结果分析', icon: BarChart3 },
  { id: 'experiments', label: '实验记录', icon: History },
]

const agentItems = [
  { id: 'task_parser', label: '任务解析 Agent', icon: Layers },
  { id: 'code_generator', label: '代码生成 Agent', icon: Code },
  { id: 'training_monitor', label: '训练监控 Agent', icon: Cpu },
  { id: 'result_analyzer', label: '结果分析 Agent', icon: FlaskConical },
]

function StatusIndicator({ status }: { status: AgentStatus }) {
  const colors = {
    idle: 'bg-muted-foreground/50',
    running: 'bg-primary animate-pulse',
    completed: 'bg-accent',
    error: 'bg-destructive'
  }
  
  return (
    <span className={cn(
      'w-2 h-2 rounded-full',
      colors[status]
    )} />
  )
}

export function Sidebar() {
  const { 
    projectName, 
    activeTab, 
    setActiveTab, 
    agentStatuses,
    currentAgent
  } = useCVAgentStore()
  
  return (
    <aside className="w-64 h-screen bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Cpu className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-sidebar-foreground">CV Agent</h1>
            <p className="text-xs text-muted-foreground">模型训练调优平台</p>
          </div>
        </div>
      </div>
      
      {/* Project name */}
      <div className="px-4 py-3 border-b border-sidebar-border">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FolderOpen className="w-4 h-4" />
          <span className="truncate">{projectName}</span>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-2 overflow-y-auto">
        <div className="mb-4">
          <p className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            工作区
          </p>
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {isActive && (
                      <ChevronRight className="w-4 h-4 ml-auto" />
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        
        {/* Agent Status */}
        <div>
          <p className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Agent 状态
          </p>
          <ul className="space-y-1">
            {agentItems.map((item) => {
              const Icon = item.icon
              const status = agentStatuses[item.id] || 'idle'
              const isActive = currentAgent === item.id
              return (
                <li key={item.id}>
                  <div
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm',
                      isActive
                        ? 'bg-primary/10 border border-primary/30'
                        : 'text-sidebar-foreground/70'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="flex-1 truncate">{item.label}</span>
                    <StatusIndicator status={status} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>
      
      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <p className="text-xs text-muted-foreground text-center">
          CV Agent v1.0.0
        </p>
      </div>
    </aside>
  )
}
