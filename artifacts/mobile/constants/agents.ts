export type AgentCategory =
  | 'communication'
  | 'productivity'
  | 'system'
  | 'research'
  | 'automation';

export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: string; // @expo/vector-icons Ionicons name
  iconSet: 'Ionicons' | 'MaterialCommunityIcons' | 'Feather';
  color: string;
  category: AgentCategory;
  status: 'active' | 'idle' | 'standby';
  capabilities: string[];
}

export const AGENTS: Agent[] = [
  {
    id: 'assistant',
    name: 'Assistant',
    description: 'Core AI orchestrator and primary interface',
    icon: 'sparkles',
    iconSet: 'Ionicons',
    color: '#00D4FF',
    category: 'system',
    status: 'active',
    capabilities: ['conversation', 'planning', 'delegation'],
  },
  {
    id: 'browser',
    name: 'Browser',
    description: 'Web search, navigation, and form automation',
    icon: 'globe-outline',
    iconSet: 'Ionicons',
    color: '#4A90E2',
    category: 'automation',
    status: 'idle',
    capabilities: ['search', 'navigate', 'fill-forms', 'download'],
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    description: 'Send and receive WhatsApp messages',
    icon: 'logo-whatsapp',
    iconSet: 'Ionicons',
    color: '#25D366',
    category: 'communication',
    status: 'standby',
    capabilities: ['send-message', 'read-message', 'voice-note'],
  },
  {
    id: 'contacts',
    name: 'Contacts',
    description: 'Manage and search your contacts',
    icon: 'people-outline',
    iconSet: 'Ionicons',
    color: '#FF9500',
    category: 'productivity',
    status: 'idle',
    capabilities: ['search', 'add', 'edit', 'group'],
  },
  {
    id: 'phone',
    name: 'Phone',
    description: 'Make calls and manage call logs',
    icon: 'call-outline',
    iconSet: 'Ionicons',
    color: '#34C759',
    category: 'communication',
    status: 'standby',
    capabilities: ['call', 'log', 'voicemail'],
  },
  {
    id: 'sms',
    name: 'SMS',
    description: 'Send and manage text messages',
    icon: 'chatbubble-outline',
    iconSet: 'Ionicons',
    color: '#5856D6',
    category: 'communication',
    status: 'idle',
    capabilities: ['send', 'read', 'reply', 'template'],
  },
  {
    id: 'email',
    name: 'Email',
    description: 'Compose, send, and manage emails',
    icon: 'mail-outline',
    iconSet: 'Ionicons',
    color: '#FF6B35',
    category: 'communication',
    status: 'idle',
    capabilities: ['compose', 'send', 'read', 'organize'],
  },
  {
    id: 'calendar',
    name: 'Calendar',
    description: 'Schedule events and manage your time',
    icon: 'calendar-outline',
    iconSet: 'Ionicons',
    color: '#FF3B30',
    category: 'productivity',
    status: 'idle',
    capabilities: ['schedule', 'remind', 'block-time', 'invite'],
  },
  {
    id: 'notification',
    name: 'Notification',
    description: 'Smart notification management and filtering',
    icon: 'notifications-outline',
    iconSet: 'Ionicons',
    color: '#FFD60A',
    category: 'system',
    status: 'active',
    capabilities: ['filter', 'summarize', 'prioritize', 'silent'],
  },
  {
    id: 'filesystem',
    name: 'Filesystem',
    description: 'Organize, convert, and manage files',
    icon: 'folder-outline',
    iconSet: 'Ionicons',
    color: '#636366',
    category: 'system',
    status: 'idle',
    capabilities: ['read', 'write', 'convert', 'compress'],
  },
  {
    id: 'automation',
    name: 'Automation',
    description: 'Multi-step workflow execution engine',
    icon: 'git-network-outline',
    iconSet: 'Ionicons',
    color: '#BF5AF2',
    category: 'automation',
    status: 'standby',
    capabilities: ['workflow', 'trigger', 'condition', 'loop'],
  },
  {
    id: 'business',
    name: 'Business',
    description: 'Spreadsheets, PDFs, and reports',
    icon: 'briefcase-outline',
    iconSet: 'Ionicons',
    color: '#30B0C7',
    category: 'productivity',
    status: 'idle',
    capabilities: ['excel', 'pdf', 'powerpoint', 'report'],
  },
  {
    id: 'research',
    name: 'Research',
    description: 'Deep web research and knowledge extraction',
    icon: 'search-outline',
    iconSet: 'Ionicons',
    color: '#FF9F0A',
    category: 'research',
    status: 'idle',
    capabilities: ['search', 'summarize', 'compare', 'cite'],
  },
  {
    id: 'memory',
    name: 'Memory',
    description: 'Long-term knowledge and context storage',
    icon: 'library-outline',
    iconSet: 'Ionicons',
    color: '#00D68F',
    category: 'system',
    status: 'active',
    capabilities: ['store', 'retrieve', 'semantic-search', 'summarize'],
  },
  {
    id: 'plugin',
    name: 'Plugin',
    description: 'Dynamic capability extensions and integrations',
    icon: 'extension-puzzle-outline',
    iconSet: 'Ionicons',
    color: '#FF375F',
    category: 'system',
    status: 'standby',
    capabilities: ['install', 'run', 'sandbox', 'approve'],
  },
];

export const AGENT_CATEGORIES: Record<AgentCategory, string> = {
  communication: 'Communication',
  productivity: 'Productivity',
  system: 'System',
  research: 'Research',
  automation: 'Automation',
};
