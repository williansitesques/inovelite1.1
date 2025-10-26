export type Size = "PP" | "P" | "M" | "G" | "GG" | "G1" | "G2" | "G3" | "G4" | "G5" | string;

export interface Cliente {
  id: string;
  nome: string;
  doc?: string;
  responsavel: string;
  whats?: string;
  email?: string;
  cep?: string;
  enderecoRua?: string;
  enderecoNumero?: string;
  enderecoComp?: string;
  enderecoBairro?: string;
  enderecoCidade?: string;
  enderecoUF?: string;
  endereco?: string; // deprecated, kept for backwards compatibility
  obs?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaGallery {
  photos: string[];
  mockups: string[];
  arts: string[];
}

export interface ProductColor {
  id: string;
  colorName: string;
  colorHex?: string;
  media: MediaGallery;
  matrix?: Partial<Record<Size, { qty?: number }>>;
  qty?: number;
}

export interface Product {
  id: string;
  name: string;
  ref: string;
  type: "Uniforme" | "Brinde";
  active: boolean;
  description?: string;
  finishes: string[];
  sizes: Size[];
  colors: ProductColor[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  ProductId: string;
  ProductName: string;
  ProductRef?: string;
  color: string;
  colorId?: string;
  media?: MediaGallery;
  grade: Partial<Record<Size, number>>;
  notes?: string;
}

export interface Order {
  id: string;
  clientName: string;
  slaISO: string;
  status: "Pré-produção" | "Em Produção" | "Concluído" | "Entregue";
  items: OrderItem[];
  logos: string[];
  mockups: string[];
  arts: string[];
  obs?: string;
  archived?: boolean;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export type StageStatus =\n  | "A Fazer"\n  | "Em Execução"\n  | "Pausada"\n  | "Aguardando Insumo"\n  | "Terceirizado-Ida"\n  | "Terceirizado"\n  | "Terceirizado-Volta"\n  | "Qualidade"\n  | "Embalagem"\n  | "Pronto";

export interface Stage {\n  id: string;\n  name: string;\n  order: number;\n  status: StageStatus;\n  type: "Interna" | "Terceirizada";\n  assigneeId?: string;\n  workstation?: string;\n  plannedMinutes?: number;\n  targetPerHour?: number;\n  outsourcedPartner?: string;\n  freightOut?: number;\n  freightBack?: number;\n  trackingCode?: string;\n  returnEtaISO?: string;\n  partialOut?: number;\n  partialBack?: number;\n  qtyBySizeDone?: Partial<Record<Size, number>>;\n  checklist: { id: string; text: string; done: boolean }[];\n  timer: { running: boolean; startedAt?: number; totalMs: number };\n  history: Array<{ at: number; user: string; action: string; meta?: any }>;\n};
  doneQty?: number;
  plannedDurationMin?: number;
  byItem?: Record<string, {
    plannedBySize?: Partial<Record<Size, number>>;
    ProducedBySize?: Partial<Record<Size, number>>;
    cron?: {
      running: boolean;
      startedAt?: number;
      totalMs: number;
    };
    status?: StageStatus;
  }>;
}

export interface OP {
  id: string;
  orderId: string;
  clientName: string;
  slaISO: string;
  publicada: boolean;
  stages: Stage[];
  mídia?: {
    photos?: string[];
    mockups?: string[];
    arts?: string[];
  };
  items?: Array<{
    id: string;
    orderItemId: string;
    productName: string;
    productRef?: string;
    colorName: string;
    qtyBySize?: Partial<Record<Size, number>>;
    totalQty: number;
    stages: Stage[];
  }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface StoreState {
  clientes: Cliente[];
  produtos: Product[];
  pedidos: Order[];
  ops: OP[];
  responsaveis: string[];
}








