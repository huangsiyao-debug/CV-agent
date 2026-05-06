'use client'

import { useCVAgentStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  BarChart3, 
  Download,
  FileText,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Target,
  TrendingUp,
  Layers
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  LineChart,
  Line,
  Legend
} from 'recharts'

// 模拟混淆矩阵数据
const confusionMatrixData = [
  { actual: '行人', 行人: 156, 车辆: 12, 自行车: 8, 其他: 4 },
  { actual: '车辆', 行人: 5, 车辆: 234, 自行车: 3, 其他: 8 },
  { actual: '自行车', 行人: 7, 车辆: 4, 自行车: 89, 其他: 5 },
  { actual: '其他', 行人: 3, 车辆: 6, 自行车: 2, 其他: 67 },
]

// PR 曲线数据
const prCurveData = Array.from({ length: 50 }, (_, i) => {
  const recall = i / 49
  const precision = Math.max(0, 0.95 - 0.3 * Math.pow(recall, 1.5) + Math.random() * 0.05)
  return { recall: recall * 100, precision: precision * 100 }
})

// 每类性能数据
const classPerformanceData = [
  { class: '行人', precision: 89.2, recall: 86.7, f1: 87.9, ap: 85.3 },
  { class: '车辆', precision: 94.1, recall: 91.8, f1: 92.9, ap: 91.2 },
  { class: '自行车', precision: 85.7, recall: 82.4, f1: 84.0, ap: 80.5 },
  { class: '交通标志', precision: 91.3, recall: 88.9, f1: 90.1, ap: 87.6 },
  { class: '红绿灯', precision: 88.5, recall: 85.2, f1: 86.8, ap: 83.9 },
]

// 雷达图数据
const radarData = [
  { metric: '精确率', value: 89.8, fullMark: 100 },
  { metric: '召回率', value: 86.7, fullMark: 100 },
  { metric: 'F1分数', value: 88.2, fullMark: 100 },
  { metric: 'mAP@50', value: 85.6, fullMark: 100 },
  { metric: 'mAP@75', value: 72.3, fullMark: 100 },
  { metric: '推理速度', value: 78.5, fullMark: 100 },
]

// 性能瓶颈分析
const bottlenecks = [
  {
    type: 'critical',
    title: '小目标检测能力不足',
    description: '在 32x32 像素以下的目标上，mAP 仅为 45.2%，显著低于整体指标。',
    suggestion: '建议增加高分辨率特征图的检测头，或使用 ATSS 标签分配策略。'
  },
  {
    type: 'warning',
    title: '类别不平衡问题',
    description: '「其他」类别的样本量较少，导致该类别的召回率仅为 76.8%。',
    suggestion: '建议使用 Focal Loss 或过采样策略来缓解类别不平衡问题。'
  },
  {
    type: 'info',
    title: '遮挡场景表现一般',
    description: '在目标遮挡超过 50% 的场景下，检测准确率下降约 15%。',
    suggestion: '考虑引入 IoU-aware 分支或使用更强的数据增强策略。'
  }
]

// 改进建议
const improvementSuggestions = [
  {
    priority: 'high',
    title: '引入 SE-Net 注意力增强',
    description: '在骨干网络中添加 SE 注意力模块，预计可提升 mAP 2-3 个百分点。',
    effort: '低',
    impact: '高'
  },
  {
    priority: 'high',
    title: '使用 Mosaic 数据增强',
    description: '将 4 张图像拼接为一张进行训练，有效提升小目标检测能力。',
    effort: '低',
    impact: '高'
  },
  {
    priority: 'medium',
    title: '多尺度特征融合优化',
    description: '采用 BiFPN 替代传统 FPN，增强多尺度特征的信息流动。',
    effort: '中',
    impact: '中'
  },
  {
    priority: 'low',
    title: '知识蒸馏',
    description: '使用更大的教师模型进行知识蒸馏，在不增加推理成本的情况下提升性能。',
    effort: '高',
    impact: '中'
  }
]

export function AnalysisPanel() {
  const { metrics, config, agentStatuses } = useCVAgentStore()
  
  const isAnalyzing = agentStatuses.result_analyzer === 'running'
  const hasResults = metrics.length > 0
  
  const latestMetrics = metrics[metrics.length - 1]
  const targetAchieved = latestMetrics?.mAP && latestMetrics.mAP >= config.targetValue
  
  const handleExportReport = () => {
    const report = `
# CV 模型训练实验报告

## 实验配置
- 任务类型: ${config.taskType}
- 模型架构: ${config.modelArchitecture}
- 训练轮数: ${config.maxEpochs}
- 批量大小: ${config.batchSize}
- 学习率: ${config.learningRate}
- 优化器: ${config.optimizer}

## 最终指标
- mAP: ${latestMetrics?.mAP ? (latestMetrics.mAP * 100).toFixed(2) : '--'}%
- 精确率: ${latestMetrics?.precision ? (latestMetrics.precision * 100).toFixed(2) : '--'}%
- 召回率: ${latestMetrics?.recall ? (latestMetrics.recall * 100).toFixed(2) : '--'}%
- F1 分数: ${latestMetrics?.f1Score ? (latestMetrics.f1Score * 100).toFixed(2) : '--'}%

## 性能瓶颈
${bottlenecks.map(b => `- ${b.title}: ${b.description}`).join('\n')}

## 改进建议
${improvementSuggestions.map(s => `- [${s.priority}] ${s.title}: ${s.description}`).join('\n')}

生成时间: ${new Date().toLocaleString()}
    `
    
    const blob = new Blob([report], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'experiment_report.md'
    a.click()
    URL.revokeObjectURL(url)
  }
  
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">结果分析</CardTitle>
                <CardDescription>由结果分析 Agent 自动生成的实验报告</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {hasResults && (
                <Badge variant={targetAchieved ? 'default' : 'secondary'}>
                  {targetAchieved ? '目标达成' : '目标未达成'}
                </Badge>
              )}
              <Button size="sm" variant="outline" onClick={handleExportReport} disabled={!hasResults}>
                <Download className="w-4 h-4 mr-2" />
                导出报告
              </Button>
            </div>
          </div>
        </CardHeader>
        
        {/* Summary Stats */}
        {hasResults && (
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-secondary/50 text-center">
                <p className="text-sm text-muted-foreground mb-1">最终 mAP</p>
                <p className="text-3xl font-bold text-foreground">
                  {latestMetrics?.mAP ? `${(latestMetrics.mAP * 100).toFixed(1)}%` : '--'}
                </p>
                {targetAchieved ? (
                  <Badge variant="outline" className="mt-2 text-accent border-accent">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    超过目标
                  </Badge>
                ) : (
                  <Badge variant="outline" className="mt-2 text-warning border-warning">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    需要优化
                  </Badge>
                )}
              </div>
              <div className="p-4 rounded-lg bg-secondary/50 text-center">
                <p className="text-sm text-muted-foreground mb-1">精确率</p>
                <p className="text-3xl font-bold text-foreground">
                  {latestMetrics?.precision ? `${(latestMetrics.precision * 100).toFixed(1)}%` : '--'}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50 text-center">
                <p className="text-sm text-muted-foreground mb-1">召回率</p>
                <p className="text-3xl font-bold text-foreground">
                  {latestMetrics?.recall ? `${(latestMetrics.recall * 100).toFixed(1)}%` : '--'}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50 text-center">
                <p className="text-sm text-muted-foreground mb-1">F1 分数</p>
                <p className="text-3xl font-bold text-foreground">
                  {latestMetrics?.f1Score ? `${(latestMetrics.f1Score * 100).toFixed(1)}%` : '--'}
                </p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>
      
      {!hasResults ? (
        <Card className="bg-card border-border">
          <CardContent className="py-16 text-center">
            <BarChart3 className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-muted-foreground">完成训练后将自动生成分析报告</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Analysis Tabs */}
          <Tabs defaultValue="performance" className="space-y-4">
            <TabsList className="bg-secondary/50">
              <TabsTrigger value="performance">性能分析</TabsTrigger>
              <TabsTrigger value="class">类别分析</TabsTrigger>
              <TabsTrigger value="bottleneck">瓶颈诊断</TabsTrigger>
              <TabsTrigger value="suggestions">改进建议</TabsTrigger>
            </TabsList>
            
            {/* Performance Analysis */}
            <TabsContent value="performance" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Radar Chart */}
                <Card className="bg-card border-border">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">综合性能雷达图</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData}>
                          <PolarGrid stroke="hsl(var(--border))" />
                          <PolarAngleAxis 
                            dataKey="metric" 
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                          />
                          <PolarRadiusAxis 
                            angle={90} 
                            domain={[0, 100]}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                          />
                          <Radar
                            name="性能指标"
                            dataKey="value"
                            stroke="hsl(var(--primary))"
                            fill="hsl(var(--primary))"
                            fillOpacity={0.3}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
                
                {/* PR Curve */}
                <Card className="bg-card border-border">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">PR 曲线</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={prCurveData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                          <XAxis 
                            dataKey="recall" 
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={12}
                            label={{ value: '召回率 (%)', position: 'bottom', fill: 'hsl(var(--muted-foreground))' }}
                          />
                          <YAxis 
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={12}
                            domain={[0, 100]}
                            label={{ value: '精确率 (%)', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--card))', 
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                            formatter={(value: number) => `${value.toFixed(1)}%`}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="precision" 
                            stroke="hsl(var(--chart-2))" 
                            strokeWidth={2}
                            dot={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Class Analysis */}
            <TabsContent value="class" className="space-y-4">
              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">各类别性能对比</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={classPerformanceData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis 
                          type="number" 
                          domain={[0, 100]}
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                        />
                        <YAxis 
                          type="category" 
                          dataKey="class"
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          width={80}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                          formatter={(value: number) => `${value.toFixed(1)}%`}
                        />
                        <Legend />
                        <Bar dataKey="precision" name="精确率" fill="hsl(var(--chart-1))" />
                        <Bar dataKey="recall" name="召回率" fill="hsl(var(--chart-2))" />
                        <Bar dataKey="ap" name="AP" fill="hsl(var(--chart-3))" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              {/* Class Performance Table */}
              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">详细指标</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 text-muted-foreground font-medium">类别</th>
                          <th className="text-right py-3 px-4 text-muted-foreground font-medium">精确率</th>
                          <th className="text-right py-3 px-4 text-muted-foreground font-medium">召回率</th>
                          <th className="text-right py-3 px-4 text-muted-foreground font-medium">F1</th>
                          <th className="text-right py-3 px-4 text-muted-foreground font-medium">AP</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classPerformanceData.map((row) => (
                          <tr key={row.class} className="border-b border-border/50 hover:bg-secondary/30">
                            <td className="py-3 px-4 font-medium">{row.class}</td>
                            <td className="text-right py-3 px-4">{row.precision.toFixed(1)}%</td>
                            <td className="text-right py-3 px-4">{row.recall.toFixed(1)}%</td>
                            <td className="text-right py-3 px-4">{row.f1.toFixed(1)}%</td>
                            <td className="text-right py-3 px-4 font-medium text-primary">{row.ap.toFixed(1)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Bottleneck Analysis */}
            <TabsContent value="bottleneck" className="space-y-4">
              <div className="space-y-4">
                {bottlenecks.map((bottleneck, index) => {
                  const typeConfig = {
                    critical: { icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/30' },
                    warning: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30' },
                    info: { icon: Lightbulb, color: 'text-info', bg: 'bg-info/10', border: 'border-info/30' }
                  }
                  const config = typeConfig[bottleneck.type as keyof typeof typeConfig]
                  const Icon = config.icon
                  
                  return (
                    <Card key={index} className={`bg-card border ${config.border}`}>
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}>
                            <Icon className={`w-5 h-5 ${config.color}`} />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground mb-2">{bottleneck.title}</h3>
                            <p className="text-sm text-muted-foreground mb-3">{bottleneck.description}</p>
                            <div className="p-3 rounded-lg bg-secondary/50">
                              <p className="text-sm">
                                <span className="font-medium text-foreground">建议: </span>
                                <span className="text-muted-foreground">{bottleneck.suggestion}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>
            
            {/* Improvement Suggestions */}
            <TabsContent value="suggestions" className="space-y-4">
              <div className="space-y-4">
                {improvementSuggestions.map((suggestion, index) => {
                  const priorityConfig = {
                    high: { label: '高优先级', color: 'bg-destructive/80 text-destructive-foreground' },
                    medium: { label: '中优先级', color: 'bg-warning/80 text-white' },
                    low: { label: '低优先级', color: 'bg-muted text-muted-foreground' }
                  }
                  const config = priorityConfig[suggestion.priority as keyof typeof priorityConfig]
                  
                  return (
                    <Card key={index} className="bg-card border-border hover:border-primary/50 transition-colors">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={config.color}>{config.label}</Badge>
                              <h3 className="font-semibold text-foreground">{suggestion.title}</h3>
                            </div>
                            <p className="text-sm text-muted-foreground mb-4">{suggestion.description}</p>
                            <div className="flex items-center gap-4 text-sm">
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">实施难度:</span>
                                <Badge variant="outline">{suggestion.effort}</Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">预期收益:</span>
                                <Badge variant="outline">{suggestion.impact}</Badge>
                              </div>
                            </div>
                          </div>
                          <Button size="sm" variant="outline">
                            应用建议
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  )
}
