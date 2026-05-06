'use client'

import { useState } from 'react'
import { useCVAgentStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  FileCode, 
  Copy, 
  Check,
  Download,
  Play,
  Terminal,
  FileJson,
  Settings
} from 'lucide-react'
import { Highlight, themes } from 'prism-react-renderer'

const defaultGeneratedCode = [
  {
    filename: 'model.py',
    language: 'python',
    description: '模型定义 - SE-Net 增强的检测网络',
    content: `import torch
import torch.nn as nn
import torch.nn.functional as F

class SEBlock(nn.Module):
    """Squeeze-and-Excitation 注意力模块"""
    def __init__(self, channels, reduction=16):
        super().__init__()
        self.avg_pool = nn.AdaptiveAvgPool2d(1)
        self.fc = nn.Sequential(
            nn.Linear(channels, channels // reduction, bias=False),
            nn.ReLU(inplace=True),
            nn.Linear(channels // reduction, channels, bias=False),
            nn.Sigmoid()
        )

    def forward(self, x):
        b, c, _, _ = x.size()
        y = self.avg_pool(x).view(b, c)
        y = self.fc(y).view(b, c, 1, 1)
        return x * y.expand_as(x)


class ConvBNReLU(nn.Module):
    """卷积 + 批归一化 + ReLU 组合模块"""
    def __init__(self, in_channels, out_channels, kernel_size=3, stride=1, padding=1):
        super().__init__()
        self.conv = nn.Conv2d(in_channels, out_channels, kernel_size, stride, padding, bias=False)
        self.bn = nn.BatchNorm2d(out_channels)
        self.relu = nn.ReLU(inplace=True)

    def forward(self, x):
        return self.relu(self.bn(self.conv(x)))


class SEResidualBlock(nn.Module):
    """带 SE 注意力的残差块"""
    def __init__(self, channels):
        super().__init__()
        self.conv1 = ConvBNReLU(channels, channels)
        self.conv2 = nn.Sequential(
            nn.Conv2d(channels, channels, 3, 1, 1, bias=False),
            nn.BatchNorm2d(channels)
        )
        self.se = SEBlock(channels)
        self.relu = nn.ReLU(inplace=True)

    def forward(self, x):
        residual = x
        out = self.conv1(x)
        out = self.conv2(out)
        out = self.se(out)
        out += residual
        return self.relu(out)


class SmallObjectDetector(nn.Module):
    """小目标检测网络 - SE-Net Enhanced"""
    def __init__(self, num_classes=80, in_channels=3):
        super().__init__()
        
        # Backbone
        self.stem = nn.Sequential(
            ConvBNReLU(in_channels, 32, 3, 2, 1),  # /2
            ConvBNReLU(32, 64, 3, 2, 1),           # /4
        )
        
        # Stage 1: /8
        self.stage1 = nn.Sequential(
            ConvBNReLU(64, 128, 3, 2, 1),
            SEResidualBlock(128),
            SEResidualBlock(128),
        )
        
        # Stage 2: /16
        self.stage2 = nn.Sequential(
            ConvBNReLU(128, 256, 3, 2, 1),
            SEResidualBlock(256),
            SEResidualBlock(256),
            SEResidualBlock(256),
        )
        
        # Stage 3: /32
        self.stage3 = nn.Sequential(
            ConvBNReLU(256, 512, 3, 2, 1),
            SEResidualBlock(512),
            SEResidualBlock(512),
        )
        
        # FPN (Feature Pyramid Network)
        self.fpn_lateral3 = nn.Conv2d(512, 256, 1)
        self.fpn_lateral2 = nn.Conv2d(256, 256, 1)
        self.fpn_lateral1 = nn.Conv2d(128, 256, 1)
        
        self.fpn_output3 = ConvBNReLU(256, 256)
        self.fpn_output2 = ConvBNReLU(256, 256)
        self.fpn_output1 = ConvBNReLU(256, 256)
        
        # Detection Heads
        self.num_classes = num_classes
        self.head_cls = nn.Sequential(
            ConvBNReLU(256, 256),
            ConvBNReLU(256, 256),
            nn.Conv2d(256, num_classes, 1)
        )
        self.head_reg = nn.Sequential(
            ConvBNReLU(256, 256),
            ConvBNReLU(256, 256),
            nn.Conv2d(256, 4, 1)  # x, y, w, h
        )
        
    def forward(self, x):
        # Backbone forward
        x = self.stem(x)
        c1 = self.stage1(x)   # /8
        c2 = self.stage2(c1)  # /16
        c3 = self.stage3(c2)  # /32
        
        # FPN forward
        p3 = self.fpn_lateral3(c3)
        p2 = self.fpn_lateral2(c2) + F.interpolate(p3, scale_factor=2, mode='nearest')
        p1 = self.fpn_lateral1(c1) + F.interpolate(p2, scale_factor=2, mode='nearest')
        
        p3 = self.fpn_output3(p3)
        p2 = self.fpn_output2(p2)
        p1 = self.fpn_output1(p1)
        
        # Detection outputs
        outputs = []
        for p in [p1, p2, p3]:
            cls = self.head_cls(p)
            reg = self.head_reg(p)
            outputs.append((cls, reg))
        
        return outputs


def build_model(num_classes=80, pretrained=False):
    """构建模型"""
    model = SmallObjectDetector(num_classes=num_classes)
    if pretrained:
        # Load pretrained weights
        pass
    return model


if __name__ == '__main__':
    # Test model
    model = build_model(num_classes=80)
    x = torch.randn(1, 3, 640, 640)
    outputs = model(x)
    
    for i, (cls, reg) in enumerate(outputs):
        print(f"Scale {i+1}: cls={cls.shape}, reg={reg.shape}")
    
    # Count parameters
    total_params = sum(p.numel() for p in model.parameters())
    print(f"Total parameters: {total_params / 1e6:.2f}M")
`
  },
  {
    filename: 'train.py',
    language: 'python',
    description: '训练脚本 - 包含完整训练循环',
    content: `import os
import time
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torch.cuda.amp import GradScaler, autocast
import logging

from model import build_model
from dataset import build_dataset, build_transforms
from loss import DetectionLoss
from utils import AverageMeter, save_checkpoint, load_checkpoint

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('training.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)


class Trainer:
    """训练器类 - 管理完整的训练流程"""
    
    def __init__(self, config):
        self.config = config
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        
        # 构建模型
        logger.info(f"Building model: {config['model_arch']}")
        self.model = build_model(num_classes=config['num_classes'])
        self.model = self.model.to(self.device)
        
        # 多 GPU 训练
        if torch.cuda.device_count() > 1:
            logger.info(f"Using {torch.cuda.device_count()} GPUs")
            self.model = nn.DataParallel(self.model)
        
        # 构建数据集
        train_transforms = build_transforms(config, is_train=True)
        val_transforms = build_transforms(config, is_train=False)
        
        train_dataset = build_dataset(config['data_path'], transforms=train_transforms, split='train')
        val_dataset = build_dataset(config['data_path'], transforms=val_transforms, split='val')
        
        self.train_loader = DataLoader(
            train_dataset,
            batch_size=config['batch_size'],
            shuffle=True,
            num_workers=config['num_workers'],
            pin_memory=True,
            drop_last=True
        )
        self.val_loader = DataLoader(
            val_dataset,
            batch_size=config['batch_size'],
            shuffle=False,
            num_workers=config['num_workers'],
            pin_memory=True
        )
        
        # 损失函数
        self.criterion = DetectionLoss(
            num_classes=config['num_classes'],
            loss_type=config['loss_function']
        )
        
        # 优化器
        self.optimizer = self._build_optimizer()
        
        # 学习率调度器
        self.scheduler = optim.lr_scheduler.CosineAnnealingLR(
            self.optimizer,
            T_max=config['epochs'],
            eta_min=config['learning_rate'] * 0.01
        )
        
        # 混合精度训练
        self.scaler = GradScaler()
        self.use_amp = config.get('use_amp', True)
        
        # 训练状态
        self.start_epoch = 0
        self.best_metric = 0
        self.global_step = 0
        
        # 恢复训练
        if config.get('resume'):
            self._resume_training(config['resume'])
    
    def _build_optimizer(self):
        """构建优化器"""
        config = self.config
        
        if config['optimizer'] == 'AdamW':
            optimizer = optim.AdamW(
                self.model.parameters(),
                lr=config['learning_rate'],
                weight_decay=config.get('weight_decay', 0.0005)
            )
        elif config['optimizer'] == 'SGD':
            optimizer = optim.SGD(
                self.model.parameters(),
                lr=config['learning_rate'],
                momentum=0.9,
                weight_decay=config.get('weight_decay', 0.0005)
            )
        else:
            optimizer = optim.Adam(
                self.model.parameters(),
                lr=config['learning_rate']
            )
        
        return optimizer
    
    def _resume_training(self, checkpoint_path):
        """恢复训练"""
        checkpoint = load_checkpoint(checkpoint_path)
        self.model.load_state_dict(checkpoint['model_state_dict'])
        self.optimizer.load_state_dict(checkpoint['optimizer_state_dict'])
        self.scheduler.load_state_dict(checkpoint['scheduler_state_dict'])
        self.start_epoch = checkpoint['epoch'] + 1
        self.best_metric = checkpoint.get('best_metric', 0)
        logger.info(f"Resumed training from epoch {self.start_epoch}")
    
    def train_epoch(self, epoch):
        """训练一个 epoch"""
        self.model.train()
        
        loss_meter = AverageMeter()
        cls_loss_meter = AverageMeter()
        reg_loss_meter = AverageMeter()
        
        start_time = time.time()
        
        for batch_idx, (images, targets) in enumerate(self.train_loader):
            images = images.to(self.device)
            targets = [{k: v.to(self.device) for k, v in t.items()} for t in targets]
            
            self.optimizer.zero_grad()
            
            with autocast(enabled=self.use_amp):
                outputs = self.model(images)
                loss_dict = self.criterion(outputs, targets)
                loss = loss_dict['total_loss']
            
            self.scaler.scale(loss).backward()
            self.scaler.step(self.optimizer)
            self.scaler.update()
            
            # 更新统计
            loss_meter.update(loss.item(), images.size(0))
            cls_loss_meter.update(loss_dict['cls_loss'].item(), images.size(0))
            reg_loss_meter.update(loss_dict['reg_loss'].item(), images.size(0))
            
            self.global_step += 1
            
            # 日志输出
            if batch_idx % self.config.get('log_interval', 50) == 0:
                lr = self.optimizer.param_groups[0]['lr']
                logger.info(
                    f"Epoch [{epoch}/{self.config['epochs']}] "
                    f"Step [{batch_idx}/{len(self.train_loader)}] "
                    f"Loss: {loss_meter.avg:.4f} "
                    f"(cls: {cls_loss_meter.avg:.4f}, reg: {reg_loss_meter.avg:.4f}) "
                    f"LR: {lr:.6f}"
                )
        
        epoch_time = time.time() - start_time
        logger.info(f"Epoch {epoch} completed in {epoch_time:.2f}s")
        
        return {
            'train_loss': loss_meter.avg,
            'cls_loss': cls_loss_meter.avg,
            'reg_loss': reg_loss_meter.avg
        }
    
    @torch.no_grad()
    def validate(self, epoch):
        """验证模型"""
        self.model.eval()
        
        loss_meter = AverageMeter()
        
        all_predictions = []
        all_targets = []
        
        for images, targets in self.val_loader:
            images = images.to(self.device)
            targets = [{k: v.to(self.device) for k, v in t.items()} for t in targets]
            
            outputs = self.model(images)
            loss_dict = self.criterion(outputs, targets)
            
            loss_meter.update(loss_dict['total_loss'].item(), images.size(0))
            
            # 收集预测结果用于计算 mAP
            # all_predictions.extend(decode_predictions(outputs))
            # all_targets.extend(targets)
        
        # 计算 mAP (简化示例)
        mAP = 0.0  # compute_mAP(all_predictions, all_targets)
        
        logger.info(f"Validation - Loss: {loss_meter.avg:.4f}, mAP: {mAP:.4f}")
        
        return {
            'val_loss': loss_meter.avg,
            'mAP': mAP
        }
    
    def train(self):
        """完整训练流程"""
        logger.info("="*50)
        logger.info("Starting training...")
        logger.info(f"Config: {self.config}")
        logger.info("="*50)
        
        for epoch in range(self.start_epoch, self.config['epochs']):
            # 训练
            train_metrics = self.train_epoch(epoch)
            
            # 验证
            val_metrics = self.validate(epoch)
            
            # 更新学习率
            self.scheduler.step()
            
            # 保存最佳模型
            if val_metrics['mAP'] > self.best_metric:
                self.best_metric = val_metrics['mAP']
                save_checkpoint(
                    {
                        'epoch': epoch,
                        'model_state_dict': self.model.state_dict(),
                        'optimizer_state_dict': self.optimizer.state_dict(),
                        'scheduler_state_dict': self.scheduler.state_dict(),
                        'best_metric': self.best_metric,
                    },
                    is_best=True,
                    filename=os.path.join(self.config['output_dir'], 'best_model.pth')
                )
                logger.info(f"New best model saved with mAP: {self.best_metric:.4f}")
            
            # 定期保存检查点
            if epoch % self.config.get('save_interval', 10) == 0:
                save_checkpoint(
                    {
                        'epoch': epoch,
                        'model_state_dict': self.model.state_dict(),
                        'optimizer_state_dict': self.optimizer.state_dict(),
                        'scheduler_state_dict': self.scheduler.state_dict(),
                        'best_metric': self.best_metric,
                    },
                    filename=os.path.join(self.config['output_dir'], f'checkpoint_epoch_{epoch}.pth')
                )
        
        logger.info("="*50)
        logger.info(f"Training completed! Best mAP: {self.best_metric:.4f}")
        logger.info("="*50)


if __name__ == '__main__':
    config = {
        'model_arch': 'SENet-Detector',
        'num_classes': 80,
        'data_path': './data/coco',
        'batch_size': 16,
        'epochs': 100,
        'learning_rate': 0.001,
        'optimizer': 'AdamW',
        'loss_function': 'focal',
        'num_workers': 4,
        'output_dir': './outputs',
        'use_amp': True,
        'log_interval': 50,
        'save_interval': 10,
    }
    
    os.makedirs(config['output_dir'], exist_ok=True)
    
    trainer = Trainer(config)
    trainer.train()
`
  },
  {
    filename: 'loss.py',
    language: 'python',
    description: '损失函数 - Focal Loss + IoU Loss',
    content: `import torch
import torch.nn as nn
import torch.nn.functional as F


class FocalLoss(nn.Module):
    """Focal Loss for handling class imbalance"""
    
    def __init__(self, alpha=0.25, gamma=2.0, reduction='mean'):
        super().__init__()
        self.alpha = alpha
        self.gamma = gamma
        self.reduction = reduction
    
    def forward(self, inputs, targets):
        ce_loss = F.cross_entropy(inputs, targets, reduction='none')
        pt = torch.exp(-ce_loss)
        focal_loss = self.alpha * (1 - pt) ** self.gamma * ce_loss
        
        if self.reduction == 'mean':
            return focal_loss.mean()
        elif self.reduction == 'sum':
            return focal_loss.sum()
        return focal_loss


class IoULoss(nn.Module):
    """IoU Loss for bounding box regression"""
    
    def __init__(self, loss_type='giou'):
        super().__init__()
        self.loss_type = loss_type
    
    def forward(self, pred_boxes, target_boxes):
        """
        pred_boxes: (N, 4) - x1, y1, x2, y2
        target_boxes: (N, 4) - x1, y1, x2, y2
        """
        # 计算交集
        inter_x1 = torch.max(pred_boxes[:, 0], target_boxes[:, 0])
        inter_y1 = torch.max(pred_boxes[:, 1], target_boxes[:, 1])
        inter_x2 = torch.min(pred_boxes[:, 2], target_boxes[:, 2])
        inter_y2 = torch.min(pred_boxes[:, 3], target_boxes[:, 3])
        
        inter_area = torch.clamp(inter_x2 - inter_x1, min=0) * torch.clamp(inter_y2 - inter_y1, min=0)
        
        # 计算并集
        pred_area = (pred_boxes[:, 2] - pred_boxes[:, 0]) * (pred_boxes[:, 3] - pred_boxes[:, 1])
        target_area = (target_boxes[:, 2] - target_boxes[:, 0]) * (target_boxes[:, 3] - target_boxes[:, 1])
        union_area = pred_area + target_area - inter_area
        
        # IoU
        iou = inter_area / (union_area + 1e-7)
        
        if self.loss_type == 'iou':
            loss = 1 - iou
        elif self.loss_type == 'giou':
            # GIoU: 计算最小外接矩形
            enclose_x1 = torch.min(pred_boxes[:, 0], target_boxes[:, 0])
            enclose_y1 = torch.min(pred_boxes[:, 1], target_boxes[:, 1])
            enclose_x2 = torch.max(pred_boxes[:, 2], target_boxes[:, 2])
            enclose_y2 = torch.max(pred_boxes[:, 3], target_boxes[:, 3])
            enclose_area = (enclose_x2 - enclose_x1) * (enclose_y2 - enclose_y1)
            
            giou = iou - (enclose_area - union_area) / (enclose_area + 1e-7)
            loss = 1 - giou
        else:
            loss = 1 - iou
        
        return loss.mean()


class DetectionLoss(nn.Module):
    """Combined detection loss"""
    
    def __init__(self, num_classes, loss_type='focal', cls_weight=1.0, reg_weight=1.0):
        super().__init__()
        self.num_classes = num_classes
        
        if loss_type == 'focal':
            self.cls_loss = FocalLoss()
        else:
            self.cls_loss = nn.CrossEntropyLoss()
        
        self.reg_loss = IoULoss(loss_type='giou')
        
        self.cls_weight = cls_weight
        self.reg_weight = reg_weight
    
    def forward(self, predictions, targets):
        """
        predictions: list of (cls_pred, reg_pred) for each scale
        targets: list of dicts with 'labels' and 'boxes'
        """
        total_cls_loss = 0
        total_reg_loss = 0
        
        # 简化的损失计算 (实际需要正负样本分配)
        for cls_pred, reg_pred in predictions:
            # 这里需要实现完整的标签分配逻辑
            # 包括 anchor 匹配、正负样本采样等
            pass
        
        # 示例返回
        device = predictions[0][0].device
        cls_loss = torch.tensor(0.5, device=device, requires_grad=True)
        reg_loss = torch.tensor(0.3, device=device, requires_grad=True)
        
        total_loss = self.cls_weight * cls_loss + self.reg_weight * reg_loss
        
        return {
            'total_loss': total_loss,
            'cls_loss': cls_loss,
            'reg_loss': reg_loss
        }
`
  },
  {
    filename: 'config.yaml',
    language: 'yaml',
    description: '配置文件 - 训练超参数配置',
    content: `# CV Agent 自动生成的训练配置
# 任务类型: 小目标检测
# 模型架构: SE-Net Enhanced YOLOv8

# 模型配置
model:
  architecture: SENet-Detector
  num_classes: 80
  in_channels: 3
  backbone: CSPDarknet
  neck: FPN
  head: DecoupledHead
  pretrained: true
  pretrained_path: null

# 数据配置
data:
  train_path: ./data/coco/train2017
  val_path: ./data/coco/val2017
  test_path: ./data/coco/test2017
  annotations: ./data/coco/annotations
  image_size: 640
  num_workers: 4

# 数据增强
augmentation:
  train:
    - type: Mosaic
      prob: 0.5
    - type: RandomFlip
      prob: 0.5
    - type: RandomCrop
      scale: [0.8, 1.0]
    - type: ColorJitter
      brightness: 0.2
      contrast: 0.2
      saturation: 0.2
      hue: 0.1
    - type: Normalize
      mean: [0.485, 0.456, 0.406]
      std: [0.229, 0.224, 0.225]
  val:
    - type: Resize
      size: 640
    - type: Normalize
      mean: [0.485, 0.456, 0.406]
      std: [0.229, 0.224, 0.225]

# 训练配置
training:
  epochs: 100
  batch_size: 16
  learning_rate: 0.001
  weight_decay: 0.0005
  warmup_epochs: 3
  warmup_lr: 0.0001
  
  # 优化器
  optimizer:
    type: AdamW
    betas: [0.9, 0.999]
    eps: 1.0e-8
  
  # 学习率调度
  scheduler:
    type: CosineAnnealing
    T_max: 100
    eta_min: 0.00001
  
  # 损失函数
  loss:
    cls_loss: FocalLoss
    reg_loss: GIoULoss
    cls_weight: 1.0
    reg_weight: 2.0

# 评估配置
evaluation:
  metric: mAP
  iou_threshold: 0.5
  conf_threshold: 0.001
  nms_threshold: 0.65
  eval_interval: 1

# 其他配置
misc:
  seed: 42
  use_amp: true
  gradient_clip: 10.0
  log_interval: 50
  save_interval: 10
  output_dir: ./outputs
  experiment_name: senet_detector_v1

# 目标指标
target:
  metric: mAP
  value: 0.85
  early_stop_patience: 20
`
  }
]

function CodeBlock({ code, language }: { code: string; language: string }) {
  return (
    <Highlight theme={themes.nightOwl} code={code} language={language as 'python' | 'yaml' | 'javascript'}>
      {({ className, style, tokens, getLineProps, getTokenProps }) => (
        <pre className={`${className} text-sm overflow-x-auto p-4`} style={{ ...style, background: 'transparent' }}>
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ line })}>
              <span className="inline-block w-8 text-muted-foreground/50 select-none text-right mr-4">
                {i + 1}
              </span>
              {line.map((token, key) => (
                <span key={key} {...getTokenProps({ token })} />
              ))}
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  )
}

export function CodePanel() {
  const { generatedCode, agentStatuses } = useCVAgentStore()
  const [copiedFile, setCopiedFile] = useState<string | null>(null)
  const [activeFile, setActiveFile] = useState(0)
  
  const isGenerating = agentStatuses.code_generator === 'running'
  const codeFiles = generatedCode.length > 0 ? generatedCode : defaultGeneratedCode
  
  const handleCopy = async (content: string, filename: string) => {
    await navigator.clipboard.writeText(content)
    setCopiedFile(filename)
    setTimeout(() => setCopiedFile(null), 2000)
  }
  
  const handleDownloadAll = () => {
    // 创建 zip 文件下载逻辑
    const content = codeFiles.map(f => `# ${f.filename}\n${f.content}`).join('\n\n---\n\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cv_agent_generated_code.txt'
    a.click()
    URL.revokeObjectURL(url)
  }
  
  return (
    <div className="space-y-4 animate-slide-up">
      {/* Header */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <FileCode className="w-4 h-4 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">生成代码</CardTitle>
                <CardDescription>由代码生成 Agent 自动生成的训练代码</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={isGenerating ? 'secondary' : 'default'}>
                {isGenerating ? '生成中...' : `${codeFiles.length} 个文件`}
              </Badge>
              <Button size="sm" variant="outline" onClick={handleDownloadAll}>
                <Download className="w-4 h-4 mr-2" />
                下载全部
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>
      
      {/* Code Editor */}
      <div className="grid grid-cols-12 gap-4">
        {/* File List */}
        <Card className="col-span-3 bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">文件列表</CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            <div className="space-y-1">
              {codeFiles.map((file, index) => {
                const Icon = file.language === 'yaml' ? FileJson : 
                             file.language === 'python' ? Terminal : FileCode
                return (
                  <button
                    key={file.filename}
                    onClick={() => setActiveFile(index)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                      activeFile === index
                        ? 'bg-primary/20 text-primary'
                        : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{file.filename}</span>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>
        
        {/* Code Content */}
        <Card className="col-span-9 bg-card border-border">
          <CardHeader className="pb-2 border-b border-border">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-mono">{codeFiles[activeFile]?.filename}</CardTitle>
                <CardDescription className="text-xs mt-1">
                  {codeFiles[activeFile]?.description}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleCopy(codeFiles[activeFile]?.content || '', codeFiles[activeFile]?.filename || '')}
                >
                  {copiedFile === codeFiles[activeFile]?.filename ? (
                    <Check className="w-4 h-4 text-accent" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              <div className="bg-[#011627] rounded-b-lg">
                <CodeBlock 
                  code={codeFiles[activeFile]?.content || ''} 
                  language={codeFiles[activeFile]?.language || 'python'} 
                />
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
