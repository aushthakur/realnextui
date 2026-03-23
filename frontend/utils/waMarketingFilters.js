const WA_FILTER_CONFIGS = [
  {
    match: '/wa-marketing/campaigns/[id]/analytics',
    title: 'Campaign Analytics Filters',
    fields: [
      { key: 'reply_search', label: 'Reply Search', type: 'text', placeholder: 'Phone or message text' },
      { key: 'activity_status', label: 'Activity Status', type: 'select', options: ['all', 'incoming', 'failed', 'read', 'delivered'] },
      { key: 'failed_only', label: 'Failed Only', type: 'select', options: ['all', 'yes', 'no'] },
      { key: 'from', label: 'From', type: 'date' },
      { key: 'to', label: 'To', type: 'date' }
    ]
  },
  {
    match: '/wa-marketing/campaigns/[id]',
    title: 'Campaign Detail Filters',
    fields: [
      { key: 'response_search', label: 'Response Search', type: 'text', placeholder: 'Phone or reply text' },
      { key: 'response_from', label: 'From', type: 'date' },
      { key: 'response_to', label: 'To', type: 'date' }
    ]
  },
  {
    match: '/wa-marketing/campaigns',
    title: 'Campaign Filters',
    fields: [
      { key: 'search', label: 'Search', type: 'text', placeholder: 'Campaign name or template' },
      { key: 'status', label: 'Status', type: 'select', options: ['all', 'draft', 'scheduled', 'running', 'completed', 'failed', 'paused', 'cancelled'] },
      { key: 'type', label: 'Type', type: 'select', options: ['all', 'broadcast', 'triggered', 'scheduled'] },
      { key: 'from', label: 'From', type: 'date' },
      { key: 'to', label: 'To', type: 'date' }
    ]
  },
  {
    match: '/wa-marketing/live-chat',
    title: 'Live Chat Filters',
    fields: [
      { key: 'search', label: 'Search', type: 'text', placeholder: 'Name or number' },
      { key: 'unread', label: 'Unread', type: 'select', options: ['all', 'yes', 'no'] },
      { key: 'status', label: 'Conversation Status', type: 'select', options: ['all', 'open', 'resolved', 'spam'] }
    ]
  },
  {
    match: '/wa-marketing/contacts',
    title: 'Contact Filters',
    fields: [
      { key: 'search', label: 'Search', type: 'text', placeholder: 'Name, phone, email' },
      { key: 'source', label: 'Source', type: 'select', options: ['all', 'manual', 'meta_ads', 'imported', 'other'] },
      { key: 'status', label: 'Status', type: 'select', options: ['all', 'new', 'active', 'inactive'] },
      { key: 'tags', label: 'Tags', type: 'text', placeholder: 'vip, warm, buyer' }
    ]
  },
  {
    match: '/wa-marketing/templates',
    title: 'Template Filters',
    fields: [
      { key: 'search', label: 'Search', type: 'text', placeholder: 'Template name' },
      { key: 'status', label: 'Status', type: 'select', options: ['all', 'APPROVED', 'PENDING', 'REJECTED'] },
      { key: 'category', label: 'Category', type: 'select', options: ['all', 'MARKETING', 'UTILITY', 'AUTHENTICATION'] },
      { key: 'language', label: 'Language', type: 'text', placeholder: 'en_US' }
    ]
  },
  {
    match: '/wa-marketing/flows',
    title: 'Flow Filters',
    fields: [
      { key: 'search', label: 'Search', type: 'text', placeholder: 'Flow name' },
      { key: 'status', label: 'Status', type: 'select', options: ['all', 'active', 'inactive', 'draft'] }
    ]
  },
  {
    match: '/wa-marketing/ai-bots',
    title: 'AI Bot Filters',
    fields: [
      { key: 'search', label: 'Search', type: 'text', placeholder: 'Bot name' },
      { key: 'status', label: 'Status', type: 'select', options: ['all', 'active', 'inactive'] },
      { key: 'model', label: 'Model', type: 'text', placeholder: 'gpt-4o-mini' }
    ]
  },
  {
    match: '/wa-marketing/knowledge-base',
    title: 'Knowledge Base Filters',
    fields: [
      { key: 'search', label: 'Search', type: 'text', placeholder: 'KB name or file' },
      { key: 'status', label: 'Status', type: 'select', options: ['all', 'active', 'archived'] },
      { key: 'has_docs', label: 'Has Documents', type: 'select', options: ['all', 'yes', 'no'] }
    ]
  },
  {
    match: '/wa-marketing/meta-ads',
    title: 'Meta Ads Filters',
    fields: [
      { key: 'search', label: 'Search', type: 'text', placeholder: 'Campaign/ad/form' },
      { key: 'status', label: 'Status', type: 'select', options: ['all', 'active', 'paused', 'completed'] },
      { key: 'from', label: 'From', type: 'date' },
      { key: 'to', label: 'To', type: 'date' }
    ]
  },
  {
    match: '/wa-marketing/settings',
    title: 'Settings Filters',
    fields: [
      { key: 'section', label: 'Section', type: 'select', options: ['all', 'whatsapp', 'api', 'notifications', 'security'] }
    ]
  }
];

const normalizePath = (pathname = '') => pathname.replace(/\/+$/, '');

export const getWaFilterConfig = (pathname = '') => {
  const normalized = normalizePath(pathname);
  const exact = WA_FILTER_CONFIGS.find(cfg => normalizePath(cfg.match) === normalized);
  if (exact) return exact;
  return WA_FILTER_CONFIGS.find(cfg => normalized.startsWith(normalizePath(cfg.match)));
};

export const getFilterQueryKey = (fieldKey) => `flt_${fieldKey}`;
