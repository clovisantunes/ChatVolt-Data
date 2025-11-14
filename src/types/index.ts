import type { Key } from "react";


export interface Servico {
  servico: string;
  valor: number;
}

export interface Categoria {
  categoria: string;
  exames: Servico[];
}

export interface TipoExame {
  id: Key | null | undefined;
  tipo: string;
  categorias: Categoria[];
}

export interface JsonData {
  tipo: string;
  categorias: Categoria[];
}


export interface FirebaseDocument {
  id: string;
  data: unknown;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
}

export interface FirebaseTipoDocument extends FirebaseDocument {
  data: TipoExame;
}

export interface FirebaseBatchResult {
  success: boolean;
  documents: number;
  errors: string[];
  duration: number;
}


export interface UploadState {
  isUploading: boolean;
  progress: number;
  error: string | null;
  success: boolean;
}

export interface FileInfo {
  name: string;
  size: number;
  type: string;
  lastModified: Date;
}

export interface JsonValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  data?: JsonData;
}


export interface TreeViewNode {
  id: string;
  label: string;
  type: 'tipo' | 'categoria' | 'exame';
  children?: TreeViewNode[];
  data?: TipoExame | Categoria | Servico;
  isExpanded?: boolean;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  timestamp: Date;
}


export const UPLOAD_STATUS = {
  IDLE: 'idle',
  UPLOADING: 'uploading',
  SUCCESS: 'success',
  ERROR: 'error',
  VALIDATING: 'validating'
} as const;

export type UploadStatus = typeof UPLOAD_STATUS[keyof typeof UPLOAD_STATUS];

export const VIEW_MODE = {
  UPLOAD: 'upload',
  MANAGE: 'manage',
  EDIT: 'edit',
  STATS: 'stats'
} as const;

export type ViewMode = typeof VIEW_MODE[keyof typeof VIEW_MODE];


export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
  testId?: string;
}

export interface JsonUploaderProps extends BaseComponentProps {
  onJsonLoad: (data: JsonData) => void;
  onError?: (error: string) => void;
  maxFileSize?: number;
  acceptedTypes?: string[];
}

export interface JsonViewerProps extends BaseComponentProps {
  data: JsonData;
  onNodeSelect?: (node: TreeViewNode) => void;
  expandedNodes?: string[];
  onExpandedNodesChange?: (nodes: string[]) => void;
}

export interface FirebaseManagerProps extends BaseComponentProps {
  data: JsonData;
  onUploadComplete: (result: FirebaseBatchResult) => void;
  onError?: (error: string) => void;
}
export interface Exame {
  servico: string;
  valor: number;
}

export interface Categoria {
  categoria: string;
  exames: Exame[];
}

export interface TipoExame {
  tipo: string;
  categorias: Categoria[];
}

export interface JsonData {
  tipos: TipoExame[];
}