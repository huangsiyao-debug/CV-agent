'use client'

import { useCVAgentStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  History, 
  Play,
  Copy,
  Trash2,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// 模拟实验记录
const mockExperiments = [
  {
    id: '1',
    name: 'SE-Net + FPN v1',
    config: {
      taskType: 'object_detection' as const,
      taskDescription: '小目标检测实验',
      modelArchitecture: 'YOLOv8 + SE-Net',
      datasetPath: './data/coco',
      targetMetric: 'mAP',
      targetValue: 0.85,
      maxEpochs: 100,
      batchSize: 16,
      learningRate: 0.001,
      optimizer: 'AdamW',
      lossFunction: 'FocalLoss',
      augmentations: ['Mosaic', 'RandomFlip', 'ColorJitter'],
      customRequirements: ''
    },
    metrics: [],
    status: 'completed' as const,
    startTime: Date.now() - 4 * 60 * 60 * 1000,
    endTime: Date.now() - 30 * 60 * 1000,
    bestMetric: 0.867
  },
  {
    id: '2',
    name: 'Baseline YOLOv8',
    config: {
      taskType: 'object_detection' as const,
      taskDescription: '基准实验',
      modelArchitecture: 'YOLOv8',
      datasetPath: './data/coco',
      targetMetric: 'mAP',
      targetValue: 0.80,
      maxEpochs: 100,
      batchSize: 16,
      learningRate: 0.001,
      optimizer: 'SGD',
      lossFunction: 'CrossEntropy',
      augmentations: ['RandomFlip'],
      customRequirements: ''
    },
    metrics: [],
    status: 'completed' as const,
    startTime: Date.now() - 8 * 60 * 60 * 1000,
    endTime: Date.now() - 4.5 * 60 * 60 * 1000,
    bestMetric: 0.812
  },
  {
    id: '3',
    name: 'SE-Net + BiFPN v1',
    config: {
      taskType: 'object_detection' as const,
      taskDescription: '多尺度特征融合优化',
      modelArchitecture: 'YOLOv8 + SE-Net + BiFPN',
      datasetPath: './data/coco',
      targetMetric: 'mAP',
      targetValue: 0.88,
      maxEpochs: 150,
      batchSize: 12,
      learningRate: 0.0008,
      optimizer: 'AdamW',
      lossFunction: 'FocalLoss',
      augmentations: ['Mosaic', 'MixUp', 'RandomFlip', 'ColorJitter'],
      customRequirements: 'BiFPN 替代 FPN'
    },
    metrics: [],
    status: 'completed' as const,
    startTime: Date.now() - 12 * 60 * 60 * 1000,
    endTime: Date.now() - 6 * 60 * 60 * 1000,
    bestMetric: 0.891
  },
  {
    id: '4',
    name: 'SE-Net + CBAM',
    config: {
      taskType: 'object_detection' as const,
      taskDescription: '注意力机制对比实验',
      modelArchitecture: 'YOLOv8 + SE-Net + CBAM',
      datasetPath: './data/coco',
      targetMetric: 'mAP',
      targetValue: 0.87,
      maxEpochs: 100,
      batchSize: 16,
      learningRate: 0.001,
      optimizer: 'AdamW',
      lossFunction: 'FocalLoss',
      augmentations: ['Mosaic', 'RandomFlip'],
      customRequirements: ''
    },
    metrics: [],
    status: 'error' as const,
    startTime: Date.now() - 2 * 60 * 60 * 1000,
    endTime: Date.now() - 1.5 * 60 * 60 * 1000,
    bestMetric: 0.756
  }
]

function formatDuration(start: number, end?: number) {
  const duration = (end || Date.now()) - start
  const hours = Math.floor(duration / (1000 * 60 * 60))
  const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
  return `${hours}h ${minutes}m`
}

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function ExperimentsPanel() {
  const { experiments: storeExperiments, setConfig, setActiveTab } = useCVAgentStore()
  
  const experiments = storeExperiments.length > 0 ? storeExperiments : mockExperiments
  
  const handleLoadExperiment = (experiment: typeof mockExperiments[0]) => {
    setConfig(experiment.config)
    setActiveTab('config')
  }
  
  const statusConfig = {
    completed: { icon: CheckCircle2, label: '已完成', color: 'text-accent' },
    running: { icon: Clock, label: '运行中', color: 'text-primary' },
    error: { icon: XCircle, label: '失败', color: 'text-destructive' },
    idle: { icon: Clock, label: '待开始', color: 'text-muted-foreground' }
  }
  
  // 统计信息
  const totalExperiments = experiments.length
  const completedExperiments = experiments.filter(e => e.status === 'completed').length
  const bestExperiment = experiments.reduce((best, current) => 
    (current.bestMetric || 0) > (best.bestMetric || 0) ? current : best
  , experiments[0])
  
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <History className="w-4 h-4 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">实验记录</CardTitle>
                <CardDescription>管理和对比所有训练实验</CardDescription>
              </div>
            </div>
            <Badge variant="outline">{totalExperiments} 个实验</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-secondary/50">
              <p className="text-sm text-muted-foreground mb-1">完成实验</p>
              <p className="text-2xl font-bold text-foreground">
                {completedExperiments} / {totalExperiments}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-secondary/50">
              <p className="text-sm text-muted-foreground mb-1">最佳 mAP</p>
              <p className="text-2xl font-bold text-accent">
                {bestExperiment?.bestMetric ? `${(bestExperiment.bestMetric * 100).toFixed(1)}%` : '--'}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-secondary/50">
              <p className="text-sm text-muted-foreground mb-1">最佳实验</p>
              <p className="text-lg font-medium text-foreground truncate">
                {bestExperiment?.name || '--'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Experiments List */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">实验列表</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[500px]">
            <div className="divide-y divide-border">
              {experiments.map((experiment) => {
                const status = statusConfig[experiment.status]
                const StatusIcon = status.icon
                const isRunning = experiment.status === 'running'
                
                return (
                  <div 
                    key={experiment.id}
                    className="p-4 hover:bg-secondary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <StatusIcon className={`w-4 h-4 ${status.color}`} />
                          <h3 className="font-semibold text-foreground truncate">
                            {experiment.name}
                          </h3>
                          <Badge variant="outline" className="text-xs">
                            {experiment.config.modelArchitecture}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3">
                          {experiment.config.taskDescription}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(experiment.startTime)}
                          </span>
                          <span>
                            耗时: {formatDuration(experiment.startTime, experiment.endTime)}
                          </span>
                          <span>
                            {experiment.config.maxEpochs} epochs
                          </span>
                          <span>
                            LR: {experiment.config.learningRate}
                          </span>
                        </div>
                        
                        {/* Config Tags */}
                        <div className="flex flex-wrap gap-1 mt-3">
                          {experiment.config.augmentations.slice(0, 3).map((aug) => (
                            <Badge key={aug} variant="secondary" className="text-xs">
                              {aug}
                            </Badge>
                          ))}
                          {experiment.config.augmentations.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{experiment.config.augmentations.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      {/* Metrics & Actions */}
                      <div className="flex items-center gap-4">
                        {experiment.bestMetric && (
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Best mAP</p>
                            <p className={`text-xl font-bold ${
                              experiment.bestMetric >= experiment.config.targetValue 
                                ? 'text-accent' 
                                : 'text-foreground'
                            }`}>
                              {(experiment.bestMetric * 100).toFixed(1)}%
                            </p>
                            {experiment.bestMetric >= experiment.config.targetValue && (
                              <Badge variant="outline" className="text-xs text-accent border-accent">
                                目标达成
                              </Badge>
                            )}
                          </div>
                        )}
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleLoadExperiment(experiment)}>
                              <Play className="w-4 h-4 mr-2" />
                              加载配置
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Copy className="w-4 h-4 mr-2" />
                              复制实验
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="w-4 h-4 mr-2" />
                              删除
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
      
      {/* Comparison Summary */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-accent" />
            消融实验对比
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">实验名称</th>
                  <th className="text-center py-3 px-4 text-muted-foreground font-medium">模型架构</th>
                  <th className="text-center py-3 px-4 text-muted-foreground font-medium">优化器</th>
                  <th className="text-center py-3 px-4 text-muted-foreground font-medium">数据增强</th>
                  <th className="text-right py-3 px-4 text-muted-foreground font-medium">mAP</th>
                  <th className="text-right py-3 px-4 text-muted-foreground font-medium">提升</th>
                </tr>
              </thead>
              <tbody>
                {experiments
                  .filter(e => e.status === 'completed')
                  .sort((a, b) => (b.bestMetric || 0) - (a.bestMetric || 0))
                  .map((exp, index, arr) => {
                    const baseline = arr.find(e => e.name.includes('Baseline'))?.bestMetric || arr[arr.length - 1].bestMetric || 0
                    const improvement = exp.bestMetric ? ((exp.bestMetric - baseline) / baseline * 100) : 0
                    
                    return (
                      <tr key={exp.id} className="border-b border-border/50 hover:bg-secondary/30">
                        <td className="py-3 px-4 font-medium">{exp.name}</td>
                        <td className="py-3 px-4 text-center text-muted-foreground">{exp.config.modelArchitecture}</td>
                        <td className="py-3 px-4 text-center text-muted-foreground">{exp.config.optimizer}</td>
                        <td className="py-3 px-4 text-center text-muted-foreground">{exp.config.augmentations.length} 项</td>
                        <td className="py-3 px-4 text-right font-bold text-primary">
                          {exp.bestMetric ? `${(exp.bestMetric * 100).toFixed(1)}%` : '--'}
                        </td>
                        <td className={`py-3 px-4 text-right font-medium ${improvement > 0 ? 'text-accent' : 'text-muted-foreground'}`}>
                          {improvement > 0 ? `+${improvement.toFixed(1)}%` : '--'}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
