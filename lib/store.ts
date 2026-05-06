import { create } from 'zustand'

export type TaskType = 'object_detection' | 'image_classification' | 'semantic_segmentation' | 'super_resolution' | 'custom'

export type AgentStatus = 'idle' | 'running' | 'completed' | 'error'

export interface TrainingConfig {
  taskType: TaskType
  taskDescription: string
  modelArchitecture: string
  datasetPath: string
  targetMetric: string
  targetValue: number
  maxEpochs: number
  batchSize: number
  learningRate: number
  optimizer: string
  lossFunction: string
  augmentations: string[]
  customRequirements: string
}

export interface TrainingMetrics {
  epoch: number
  trainLoss: number
  valLoss: number
  accuracy?: number
  mAP?: number
  precision?: number
  recall?: number
  f1Score?: number
  learningRate: number
  timestamp: number
}

export interface AgentLog {
  id: string
  timestamp: number
  agent: 'task_parser' | 'code_generator' | 'training_monitor' | 'result_analyzer'
  type: 'info' | 'success' | 'warning' | 'error' | 'action'
  message: string
  details?: string
}

export interface GeneratedCode {
  filename: string
  language: string
  content: string
  description: string
}

export interface AnalysisResult {
  confusionMatrix?: number[][]
  classLabels?: string[]
  prCurve?: { recall: number; precision: number }[]
  rocCurve?: { fpr: number; tpr: number }[]
  performanceBottlenecks: string[]
  improvementSuggestions: string[]
  experimentSummary: string
}

export interface ExperimentRecord {
  id: string
  name: string
  config: TrainingConfig
  metrics: TrainingMetrics[]
  status: AgentStatus
  startTime: number
  endTime?: number
  bestMetric?: number
}

interface CVAgentStore {
  // Project configuration
  projectName: string
  setProjectName: (name: string) => void
  
  // Training configuration
  config: TrainingConfig
  setConfig: (config: Partial<TrainingConfig>) => void
  
  // Agent states
  currentAgent: 'none' | 'task_parser' | 'code_generator' | 'training_monitor' | 'result_analyzer'
  setCurrentAgent: (agent: CVAgentStore['currentAgent']) => void
  
  agentStatuses: Record<string, AgentStatus>
  setAgentStatus: (agent: string, status: AgentStatus) => void
  
  // Training metrics
  metrics: TrainingMetrics[]
  addMetric: (metric: TrainingMetrics) => void
  clearMetrics: () => void
  
  // Agent logs
  logs: AgentLog[]
  addLog: (log: Omit<AgentLog, 'id' | 'timestamp'>) => void
  clearLogs: () => void
  
  // Generated code
  generatedCode: GeneratedCode[]
  setGeneratedCode: (code: GeneratedCode[]) => void
  
  // Training plan
  trainingPlan: string
  setTrainingPlan: (plan: string) => void
  
  // Analysis results
  analysisResult: AnalysisResult | null
  setAnalysisResult: (result: AnalysisResult | null) => void
  
  // Experiment history
  experiments: ExperimentRecord[]
  addExperiment: (experiment: ExperimentRecord) => void
  
  // UI state
  activeTab: string
  setActiveTab: (tab: string) => void
  
  // Actions
  startTraining: () => void
  stopTraining: () => void
  resetProject: () => void
  
  isTraining: boolean
}

const defaultConfig: TrainingConfig = {
  taskType: 'object_detection',
  taskDescription: '',
  modelArchitecture: 'YOLOv8',
  datasetPath: '',
  targetMetric: 'mAP',
  targetValue: 0.85,
  maxEpochs: 100,
  batchSize: 16,
  learningRate: 0.001,
  optimizer: 'AdamW',
  lossFunction: 'CrossEntropy',
  augmentations: ['RandomFlip', 'RandomCrop', 'ColorJitter'],
  customRequirements: ''
}

export const useCVAgentStore = create<CVAgentStore>((set, get) => ({
  projectName: '新建CV项目',
  setProjectName: (name) => set({ projectName: name }),
  
  config: defaultConfig,
  setConfig: (config) => set((state) => ({ config: { ...state.config, ...config } })),
  
  currentAgent: 'none',
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
  
  agentStatuses: {
    task_parser: 'idle',
    code_generator: 'idle',
    training_monitor: 'idle',
    result_analyzer: 'idle'
  },
  setAgentStatus: (agent, status) => set((state) => ({
    agentStatuses: { ...state.agentStatuses, [agent]: status }
  })),
  
  metrics: [],
  addMetric: (metric) => set((state) => ({ metrics: [...state.metrics, metric] })),
  clearMetrics: () => set({ metrics: [] }),
  
  logs: [],
  addLog: (log) => set((state) => ({
    logs: [...state.logs, { ...log, id: crypto.randomUUID(), timestamp: Date.now() }]
  })),
  clearLogs: () => set({ logs: [] }),
  
  generatedCode: [],
  setGeneratedCode: (code) => set({ generatedCode: code }),
  
  trainingPlan: '',
  setTrainingPlan: (plan) => set({ trainingPlan: plan }),
  
  analysisResult: null,
  setAnalysisResult: (result) => set({ analysisResult: result }),
  
  experiments: [],
  addExperiment: (experiment) => set((state) => ({
    experiments: [...state.experiments, experiment]
  })),
  
  activeTab: 'config',
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  isTraining: false,
  
  startTraining: () => {
    set({ isTraining: true, currentAgent: 'task_parser' })
    get().setAgentStatus('task_parser', 'running')
  },
  
  stopTraining: () => {
    set({ isTraining: false, currentAgent: 'none' })
    const statuses = get().agentStatuses
    Object.keys(statuses).forEach(agent => {
      if (statuses[agent] === 'running') {
        get().setAgentStatus(agent, 'idle')
      }
    })
  },
  
  resetProject: () => set({
    config: defaultConfig,
    currentAgent: 'none',
    agentStatuses: {
      task_parser: 'idle',
      code_generator: 'idle',
      training_monitor: 'idle',
      result_analyzer: 'idle'
    },
    metrics: [],
    logs: [],
    generatedCode: [],
    trainingPlan: '',
    analysisResult: null,
    isTraining: false,
    activeTab: 'config'
  })
}))
