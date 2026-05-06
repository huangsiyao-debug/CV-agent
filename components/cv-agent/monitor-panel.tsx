'use client'

import { useEffect, useState } from 'react'
import { useCVAgentStore, TrainingMetrics } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { 
  Activity, 
  Play, 
  Pause,
  TrendingDown,
  TrendingUp,
  Cpu,
  Clock,
  Target,
  Zap,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area
} from 'recharts'

// 模拟训练数据生成
function generateMockMetrics(epoch: number): TrainingMetrics {
  const baseTrainLoss = 2.5 * Math.exp(-epoch * 0.03) + 0.1
  const baseValLoss = 2.8 * Math.exp(-epoch * 0.025) + 0.15
  
  return {
    epoch,
    trainLoss: baseTrainLoss + Math.random() * 0.1,
    valLoss: baseValLoss + Math.random() * 0.15,
    accuracy: Math.min(0.95, 0.5 + epoch * 0.005 + Math.random() * 0.02),
    mAP: Math.min(0.9, 0.3 + epoch * 0.006 + Math.random() * 0.02),
    precision: Math.min(0.92, 0.4 + epoch * 0.005 + Math.random() * 0.02),
    recall: Math.min(0.88, 0.35 + epoch * 0.005 + Math.random() * 0.02),
    f1Score: Math.min(0.9, 0.37 + epoch * 0.005 + Math.random() * 0.02),
    learningRate: 0.001 * Math.cos(Math.PI * epoch / 200) * 0.5 + 0.0005,
    timestamp: Date.now()
  }
}

export function MonitorPanel() {
  const { 
    metrics, 
    addMetric, 
    config, 
    isTraining, 
    startTraining, 
    stopTraining,
    logs,
    addLog,
    agentStatuses,
    setAgentStatus,
    setCurrentAgent,
    setTrainingPlan
  } = useCVAgentStore()
  
  const [simulationInterval, setSimulationInterval] = useState<NodeJS.Timeout | null>(null)
  
  const currentEpoch = metrics.length
  const progress = (currentEpoch / config.maxEpochs) * 100
  const latestMetrics = metrics[metrics.length - 1]
  
  // 模拟训练过程
  const handleStartTraining = () => {
    startTraining()
    
    // 模拟任务解析
    addLog({ agent: 'task_parser', type: 'action', message: '开始解析任务需求...' })
    
    setTimeout(() => {
      addLog({ agent: 'task_parser', type: 'success', message: '任务解析完成' })
      setAgentStatus('task_parser', 'completed')
      setTrainingPlan('generated')
      
      // 模拟代码生成
      setCurrentAgent('code_generator')
      setAgentStatus('code_generator', 'running')
      addLog({ agent: 'code_generator', type: 'action', message: '正在生成训练代码...' })
      
      setTimeout(() => {
        addLog({ agent: 'code_generator', type: 'success', message: '代码生成完成，共生成 4 个文件' })
        setAgentStatus('code_generator', 'completed')
        
        // 开始训练监控
        setCurrentAgent('training_monitor')
        setAgentStatus('training_monitor', 'running')
        addLog({ agent: 'training_monitor', type: 'action', message: '开始训练监控...' })
        
        // 模拟训练 epoch
        let epoch = 0
        const interval = setInterval(() => {
          if (epoch >= config.maxEpochs) {
            clearInterval(interval)
            setAgentStatus('training_monitor', 'completed')
            setCurrentAgent('result_analyzer')
            setAgentStatus('result_analyzer', 'running')
            addLog({ agent: 'result_analyzer', type: 'action', message: '正在分析训练结果...' })
            
            setTimeout(() => {
              addLog({ agent: 'result_analyzer', type: 'success', message: '结果分析完成' })
              setAgentStatus('result_analyzer', 'completed')
              setCurrentAgent('none')
            }, 2000)
            return
          }
          
          const newMetrics = generateMockMetrics(epoch)
          addMetric(newMetrics)
          
          // 模拟自动调参日志
          if (epoch > 0 && epoch % 10 === 0) {
            addLog({ 
              agent: 'training_monitor', 
              type: 'info', 
              message: `Epoch ${epoch}: 检测到验证损失下降放缓，自动调整学习率` 
            })
          }
          
          if (epoch > 0 && epoch % 25 === 0 && newMetrics.mAP && newMetrics.mAP > 0.5) {
            addLog({ 
              agent: 'training_monitor', 
              type: 'success', 
              message: `Epoch ${epoch}: mAP 达到 ${(newMetrics.mAP * 100).toFixed(1)}%，模型性能提升显著` 
            })
          }
          
          epoch++
        }, 300) // 加速模拟
        
        setSimulationInterval(interval)
      }, 2000)
    }, 1500)
  }
  
  const handleStopTraining = () => {
    stopTraining()
    if (simulationInterval) {
      clearInterval(simulationInterval)
      setSimulationInterval(null)
    }
    addLog({ agent: 'training_monitor', type: 'warning', message: '训练已手动停止' })
  }
  
  useEffect(() => {
    return () => {
      if (simulationInterval) {
        clearInterval(simulationInterval)
      }
    }
  }, [simulationInterval])
  
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = Math.floor(seconds % 60)
    return `${h}h ${m}m ${s}s`
  }
  
  const estimatedTimeRemaining = ((config.maxEpochs - currentEpoch) * 2.5) // 假设每个 epoch 2.5 分钟
  
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Training Control */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isTraining ? 'bg-accent/20' : 'bg-primary/20'
              }`}>
                <Activity className={`w-4 h-4 ${isTraining ? 'text-accent' : 'text-primary'}`} />
              </div>
              <div>
                <CardTitle className="text-lg">训练监控</CardTitle>
                <CardDescription>实时监控训练进度与性能指标</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={isTraining ? 'default' : 'secondary'} className={isTraining ? 'animate-pulse' : ''}>
                {isTraining ? '训练中' : '待开始'}
              </Badge>
              {!isTraining ? (
                <Button onClick={handleStartTraining} className="gap-2">
                  <Play className="w-4 h-4" />
                  开始训练
                </Button>
              ) : (
                <Button variant="destructive" onClick={handleStopTraining} className="gap-2">
                  <Pause className="w-4 h-4" />
                  停止训练
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">训练进度</span>
              <span className="font-mono">{currentEpoch} / {config.maxEpochs} epochs</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="p-4 rounded-lg bg-secondary/50">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs">预计剩余时间</span>
              </div>
              <p className="text-xl font-bold text-foreground">
                {isTraining ? formatTime(estimatedTimeRemaining * 60) : '--'}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-secondary/50">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Target className="w-4 h-4" />
                <span className="text-xs">当前 {config.targetMetric}</span>
              </div>
              <p className="text-xl font-bold text-foreground">
                {latestMetrics?.mAP ? `${(latestMetrics.mAP * 100).toFixed(1)}%` : '--'}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-secondary/50">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <TrendingDown className="w-4 h-4" />
                <span className="text-xs">训练损失</span>
              </div>
              <p className="text-xl font-bold text-foreground">
                {latestMetrics?.trainLoss?.toFixed(4) || '--'}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-secondary/50">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Zap className="w-4 h-4" />
                <span className="text-xs">学习率</span>
              </div>
              <p className="text-xl font-bold font-mono text-foreground">
                {latestMetrics?.learningRate?.toExponential(2) || '--'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Loss Curve */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">损失曲线</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="epoch" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="trainLoss" 
                    name="训练损失"
                    stroke="hsl(var(--chart-1))" 
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="valLoss" 
                    name="验证损失"
                    stroke="hsl(var(--chart-4))" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        {/* Metrics Curve */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">性能指标</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="epoch" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    domain={[0, 1]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="mAP" 
                    name="mAP"
                    stroke="hsl(var(--chart-2))" 
                    fill="hsl(var(--chart-2) / 0.2)"
                    strokeWidth={2}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="precision" 
                    name="精确率"
                    stroke="hsl(var(--chart-3))" 
                    fill="hsl(var(--chart-3) / 0.2)"
                    strokeWidth={2}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="recall" 
                    name="召回率"
                    stroke="hsl(var(--chart-5))" 
                    fill="hsl(var(--chart-5) / 0.2)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Learning Rate Schedule */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">学习率调度</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="epoch" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickFormatter={(value) => value.toExponential(1)}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number) => value.toExponential(3)}
                />
                <Line 
                  type="monotone" 
                  dataKey="learningRate" 
                  name="学习率"
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      {/* Agent Logs */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Agent 日志</CardTitle>
            <Badge variant="outline">{logs.length} 条记录</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-64">
            <div className="space-y-2">
              {logs.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  暂无日志，点击「开始训练」后将显示 Agent 运行日志
                </p>
              ) : (
                logs.slice().reverse().map((log) => {
                  const iconMap = {
                    info: <Cpu className="w-4 h-4 text-info" />,
                    success: <CheckCircle2 className="w-4 h-4 text-accent" />,
                    warning: <AlertTriangle className="w-4 h-4 text-warning" />,
                    error: <AlertTriangle className="w-4 h-4 text-destructive" />,
                    action: <Zap className="w-4 h-4 text-primary" />
                  }
                  
                  const agentLabels = {
                    task_parser: '任务解析',
                    code_generator: '代码生成',
                    training_monitor: '训练监控',
                    result_analyzer: '结果分析'
                  }
                  
                  return (
                    <div 
                      key={log.id} 
                      className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30 text-sm"
                    >
                      {iconMap[log.type]}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs">
                            {agentLabels[log.agent]}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-foreground">{log.message}</p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
