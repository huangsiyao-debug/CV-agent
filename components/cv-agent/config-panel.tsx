'use client'

import { useCVAgentStore, TaskType } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Target, 
  Database, 
  Settings2, 
  Gauge,
  Layers,
  Zap,
  Shuffle
} from 'lucide-react'

const taskTypes: { value: TaskType; label: string; description: string }[] = [
  { value: 'object_detection', label: '目标检测', description: '识别图像中的物体位置和类别' },
  { value: 'image_classification', label: '图像分类', description: '对整张图像进行类别分类' },
  { value: 'semantic_segmentation', label: '语义分割', description: '像素级别的图像分割' },
  { value: 'super_resolution', label: '图像超分', description: '提升图像分辨率和清晰度' },
  { value: 'custom', label: '自定义任务', description: '定义自己的CV任务' },
]

const modelArchitectures: Record<TaskType, string[]> = {
  object_detection: ['YOLOv8', 'YOLOv9', 'RT-DETR', 'Faster R-CNN', 'RetinaNet', 'SSD', 'SE-Net Enhanced'],
  image_classification: ['ResNet', 'EfficientNet', 'ViT', 'ConvNeXt', 'Swin Transformer', 'DenseNet'],
  semantic_segmentation: ['U-Net', 'DeepLabV3+', 'SegFormer', 'Mask2Former', 'FCN', 'PSPNet'],
  super_resolution: ['ESRGAN', 'Real-ESRGAN', 'SwinIR', 'HAT', 'EDSR', 'RCAN'],
  custom: ['自定义模型']
}

const optimizers = ['AdamW', 'Adam', 'SGD', 'RMSprop', 'LARS', 'LAMB']
const lossFunctions = ['CrossEntropy', 'FocalLoss', 'DiceLoss', 'IoULoss', 'L1Loss', 'MSELoss', 'SmoothL1Loss']
const augmentations = [
  'RandomFlip', 'RandomCrop', 'ColorJitter', 'RandomRotation', 
  'GaussianBlur', 'Mosaic', 'MixUp', 'CutOut', 'AutoAugment'
]

export function ConfigPanel() {
  const { config, setConfig, projectName, setProjectName } = useCVAgentStore()
  
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Project Info */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Settings2 className="w-4 h-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">项目信息</CardTitle>
              <CardDescription>配置项目基本信息</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="projectName">项目名称</Label>
            <Input
              id="projectName"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="输入项目名称"
              className="bg-input border-border"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="taskDescription">任务描述</Label>
            <Textarea
              id="taskDescription"
              value={config.taskDescription}
              onChange={(e) => setConfig({ taskDescription: e.target.value })}
              placeholder="详细描述你的CV任务需求，例如：训练一个小目标检测模型，目标精度mAP达到85%以上..."
              rows={3}
              className="bg-input border-border resize-none"
            />
          </div>
        </CardContent>
      </Card>
      
      {/* Task Type */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
              <Target className="w-4 h-4 text-accent" />
            </div>
            <div>
              <CardTitle className="text-lg">任务类型</CardTitle>
              <CardDescription>选择CV任务类型</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {taskTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setConfig({ taskType: type.value })}
                className={`p-4 rounded-lg border text-left transition-all ${
                  config.taskType === type.value
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-secondary/50 hover:border-primary/50'
                }`}
              >
                <p className="font-medium text-foreground">{type.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Model Configuration */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-chart-3/20 flex items-center justify-center">
              <Layers className="w-4 h-4 text-chart-3" />
            </div>
            <div>
              <CardTitle className="text-lg">模型配置</CardTitle>
              <CardDescription>选择模型架构和目标指标</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>模型架构</Label>
              <Select
                value={config.modelArchitecture}
                onValueChange={(value) => setConfig({ modelArchitecture: value })}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="选择模型架构" />
                </SelectTrigger>
                <SelectContent>
                  {modelArchitectures[config.taskType].map((arch) => (
                    <SelectItem key={arch} value={arch}>{arch}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>目标指标</Label>
              <Select
                value={config.targetMetric}
                onValueChange={(value) => setConfig({ targetMetric: value })}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="选择目标指标" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mAP">mAP (平均精度)</SelectItem>
                  <SelectItem value="accuracy">Accuracy (准确率)</SelectItem>
                  <SelectItem value="f1">F1 Score</SelectItem>
                  <SelectItem value="iou">IoU</SelectItem>
                  <SelectItem value="psnr">PSNR</SelectItem>
                  <SelectItem value="ssim">SSIM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>目标值: {config.targetValue}</Label>
              <Badge variant="secondary">{(config.targetValue * 100).toFixed(0)}%</Badge>
            </div>
            <Slider
              value={[config.targetValue]}
              onValueChange={([value]) => setConfig({ targetValue: value })}
              min={0.5}
              max={0.99}
              step={0.01}
              className="py-2"
            />
          </div>
        </CardContent>
      </Card>
      
      {/* Dataset */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-chart-5/20 flex items-center justify-center">
              <Database className="w-4 h-4 text-chart-5" />
            </div>
            <div>
              <CardTitle className="text-lg">数据集配置</CardTitle>
              <CardDescription>配置数据集路径和增强策略</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="datasetPath">数据集路径</Label>
            <Input
              id="datasetPath"
              value={config.datasetPath}
              onChange={(e) => setConfig({ datasetPath: e.target.value })}
              placeholder="/path/to/dataset 或 coco, voc, imagenet..."
              className="bg-input border-border font-mono text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label>数据增强 <Badge variant="outline" className="ml-2">{config.augmentations.length} 项已选</Badge></Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
              {augmentations.map((aug) => (
                <div key={aug} className="flex items-center space-x-2">
                  <Checkbox
                    id={aug}
                    checked={config.augmentations.includes(aug)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setConfig({ augmentations: [...config.augmentations, aug] })
                      } else {
                        setConfig({ augmentations: config.augmentations.filter(a => a !== aug) })
                      }
                    }}
                  />
                  <label
                    htmlFor={aug}
                    className="text-sm text-muted-foreground cursor-pointer hover:text-foreground"
                  >
                    {aug}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Training Hyperparameters */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-chart-4/20 flex items-center justify-center">
              <Gauge className="w-4 h-4 text-chart-4" />
            </div>
            <div>
              <CardTitle className="text-lg">训练超参数</CardTitle>
              <CardDescription>配置训练过程的超参数</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="epochs">训练轮数</Label>
              <Input
                id="epochs"
                type="number"
                value={config.maxEpochs}
                onChange={(e) => setConfig({ maxEpochs: parseInt(e.target.value) || 100 })}
                className="bg-input border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="batchSize">批量大小</Label>
              <Input
                id="batchSize"
                type="number"
                value={config.batchSize}
                onChange={(e) => setConfig({ batchSize: parseInt(e.target.value) || 16 })}
                className="bg-input border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lr">学习率</Label>
              <Input
                id="lr"
                type="number"
                step="0.0001"
                value={config.learningRate}
                onChange={(e) => setConfig({ learningRate: parseFloat(e.target.value) || 0.001 })}
                className="bg-input border-border"
              />
            </div>
            <div className="space-y-2">
              <Label>优化器</Label>
              <Select
                value={config.optimizer}
                onValueChange={(value) => setConfig({ optimizer: value })}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {optimizers.map((opt) => (
                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>损失函数</Label>
              <Select
                value={config.lossFunction}
                onValueChange={(value) => setConfig({ lossFunction: value })}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {lossFunctions.map((loss) => (
                    <SelectItem key={loss} value={loss}>{loss}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Custom Requirements */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">自定义需求</CardTitle>
              <CardDescription>添加特殊需求或约束条件</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Textarea
            value={config.customRequirements}
            onChange={(e) => setConfig({ customRequirements: e.target.value })}
            placeholder="例如：需要支持 TensorRT 部署、模型参数量不超过 10M、推理速度需达到 30FPS..."
            rows={3}
            className="bg-input border-border resize-none"
          />
        </CardContent>
      </Card>
    </div>
  )
}
