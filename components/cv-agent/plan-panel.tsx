'use client'

import { useCVAgentStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  Lightbulb,
  Target,
  Cpu,
  Clock
} from 'lucide-react'

export function PlanPanel() {
  const { trainingPlan, config, agentStatuses } = useCVAgentStore()
  
  const isPlanGenerated = trainingPlan.length > 0
  const isGenerating = agentStatuses.task_parser === 'running'
  
  // Mock training plan structure for display
  const planSections = [
    {
      title: '任务分析',
      icon: Target,
      status: isPlanGenerated ? 'completed' : isGenerating ? 'running' : 'pending',
      content: isPlanGenerated ? `
### 任务类型
${config.taskType === 'object_detection' ? '目标检测' : config.taskType}

### 核心目标
- 目标指标: ${config.targetMetric} ≥ ${(config.targetValue * 100).toFixed(0)}%
- 模型架构: ${config.modelArchitecture}

### 关键挑战
1. 小目标检测的特征提取困难
2. 背景复杂导致的误检问题
3. 类别不平衡问题
      ` : ''
    },
    {
      title: '模型架构设计',
      icon: Cpu,
      status: isPlanGenerated ? 'completed' : 'pending',
      content: isPlanGenerated ? `
### 骨干网络
${config.modelArchitecture} 作为基础架构

### 增强模块
- SE (Squeeze-and-Excitation) 注意力模块
- FPN (Feature Pyramid Network) 多尺度特征融合
- SPP (Spatial Pyramid Pooling) 空间金字塔池化

### 检测头
- 解耦头设计 (分类 + 回归分支)
- Anchor-free 检测范式
      ` : ''
    },
    {
      title: '训练策略',
      icon: Lightbulb,
      status: isPlanGenerated ? 'completed' : 'pending',
      content: isPlanGenerated ? `
### 学习率调度
- 初始学习率: ${config.learningRate}
- 调度策略: Cosine Annealing with Warmup
- Warmup 轮数: 3 epochs

### 数据增强
${config.augmentations.map(aug => `- ${aug}`).join('\n')}

### 正则化
- Weight Decay: 0.0005
- Label Smoothing: 0.1
- DropBlock: p=0.1
      ` : ''
    },
    {
      title: '预计时间线',
      icon: Clock,
      status: isPlanGenerated ? 'completed' : 'pending',
      content: isPlanGenerated ? `
### 阶段划分
1. **数据准备** (5-10 min)
   - 数据集验证
   - 数据格式转换
   - 统计信息分析

2. **初始训练** (${Math.round(config.maxEpochs * 0.3)} epochs)
   - 特征提取层训练
   - 基础检测能力建立

3. **精调阶段** (${Math.round(config.maxEpochs * 0.7)} epochs)
   - 全模型端到端训练
   - 超参数自动调优

4. **验证评估** (5-10 min)
   - 测试集评估
   - 消融实验分析
      ` : ''
    }
  ]
  
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Status Overview */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <FileText className="w-4 h-4 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">训练方案</CardTitle>
                <CardDescription>由任务解析 Agent 自动生成</CardDescription>
              </div>
            </div>
            <Badge variant={isPlanGenerated ? 'default' : isGenerating ? 'secondary' : 'outline'}>
              {isPlanGenerated ? '已生成' : isGenerating ? '生成中...' : '待生成'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {!isPlanGenerated && !isGenerating && (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>点击「开始训练」后，Agent 将自动分析任务并生成训练方案</p>
            </div>
          )}
          
          {isGenerating && (
            <div className="text-center py-8">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <p className="text-muted-foreground">正在分析任务需求...</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Plan Sections */}
      {(isPlanGenerated || isGenerating) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {planSections.map((section, index) => {
            const Icon = section.icon
            return (
              <Card 
                key={section.title} 
                className={`bg-card border-border transition-all ${
                  section.status === 'running' ? 'animate-pulse-glow' : ''
                }`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      section.status === 'completed' 
                        ? 'bg-accent/20 text-accent' 
                        : section.status === 'running'
                        ? 'bg-primary/20 text-primary'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {section.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : section.status === 'running' ? (
                        <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                      ) : (
                        <span className="text-xs">{index + 1}</span>
                      )}
                    </div>
                    <CardTitle className="text-base">{section.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {section.content ? (
                    <ScrollArea className="h-48">
                      <div className="prose prose-sm prose-invert max-w-none">
                        <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-sans leading-relaxed">
                          {section.content}
                        </pre>
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-muted-foreground">
                      <p className="text-sm">等待生成...</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
      
      {/* Summary */}
      {isPlanGenerated && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-chart-3" />
              方案总结
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="text-sm text-muted-foreground">预计训练时间</p>
                <p className="text-2xl font-bold text-foreground">~4h</p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="text-sm text-muted-foreground">GPU 显存需求</p>
                <p className="text-2xl font-bold text-foreground">8GB+</p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="text-sm text-muted-foreground">模型参数量</p>
                <p className="text-2xl font-bold text-foreground">~25M</p>
              </div>
            </div>
            <div className="mt-4 p-4 rounded-lg bg-primary/10 border border-primary/30">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Agent 建议</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    根据您的配置，建议采用 SE-Net 增强的 {config.modelArchitecture} 架构，
                    配合 Mosaic 数据增强可有效提升小目标检测效果。训练过程中 Agent 将自动监控指标并调整学习率。
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
