import type { Message } from "@/components/screens/dashboard";

// API Types
export interface MessageStatus {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  kind: 'api_call' | 'function_call';
  created_at: string;
  completed_at?: string;
  result?: {
    text?: string;
    rendered?: string;
    latex_blocks?: any[];
    tier?: string;
    model_used?: string;
    routing?: string;
    summary?: string;
    recommendations?: string[];
    charts?: any;
  };
  error?: string;
}

export interface ChatPost {
  query: string;
  context?: Record<string, any>;
  user_id?: string;
  stream?: boolean;
}


export interface ExtendedMessage extends Message {
  status?: 'processing';
}
export interface DashboardContentProps {
  userData?: UserData;
  selectedMenu: string;
  sidebarCollapsed: boolean;
}