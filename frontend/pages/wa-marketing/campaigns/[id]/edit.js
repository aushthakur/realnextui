import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../../components/Layout';
import { useAuth } from '../../../../contexts/AuthContext';
import { campaignsAPI, templatesAPI, leadsAPI } from '../../../../utils/api';
import toast from 'react-hot-toast';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Button } from '../../../../components/ui/Button';

export default function EditCampaign() {
  const router = useRouter();
  const { id } = router.query;
  const { user, loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [leads, setLeads] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    templateName: '',
    audienceType: 'all',
    selectedLeadIds: [],
    scheduledAt: '',
    isImmediate: true,
    variableValues: {}
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
      return;
    }

    if (user && id) {
      fetchInitialData();
    }
  }, [user, authLoading, id]);

  const fetchInitialData = async () => {
    try {
      const [campaignRes, templatesRes, leadsRes] = await Promise.all([
        campaignsAPI.getCampaign(id),
        templatesAPI.getTemplates(),
        leadsAPI.getLeads({ limit: 200 })
      ]);

      const campaign = campaignRes?.data?.data || {};
      const templateList = Array.isArray(templatesRes.data) ? templatesRes.data : (templatesRes.data?.data || []);
      const leadsList = Array.isArray(leadsRes.data?.data) ? leadsRes.data.data : [];

      setTemplates(templateList);
      setLeads(leadsList);

      setFormData({
        name: campaign.name || '',
        description: campaign.description || campaign.metadata?.description || '',
        templateName: campaign.template_name || '',
        audienceType: campaign.target_audience?.type === 'all' ? 'all' : 'manual',
        selectedLeadIds: Array.isArray(campaign.target_audience?.include) ? campaign.target_audience.include.map((x) => x.toString()) : [],
        scheduledAt: campaign.scheduled_at ? new Date(campaign.scheduled_at).toISOString().slice(0, 16) : '',
        isImmediate: !campaign.scheduled_at,
        variableValues: campaign.template_data?.variable_mapping || {}
      });
    } catch (error) {
      console.error('Failed to fetch campaign edit data:', error);
      toast.error('Failed to load campaign data');
    } finally {
      setLoading(false);
    }
  };

  const selectedTemplate = useMemo(() => {
    return templates.find((t) => t.name === formData.templateName) || null;
  }, [templates, formData.templateName]);

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('Campaign name is required');
      return;
    }

    if (!formData.templateName) {
      toast.error('Please select a template');
      return;
    }

    if (formData.audienceType === 'manual' && formData.selectedLeadIds.length === 0) {
      toast.error('Select at least one contact');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        template_name: formData.templateName,
        template_data: {
          language_code: selectedTemplate?.language || 'en_US',
          variable_mapping: formData.variableValues || {}
        },
        target_audience: formData.audienceType === 'all'
          ? { type: 'all' }
          : { include: formData.selectedLeadIds },
        scheduled_at: formData.isImmediate ? null : formData.scheduledAt,
        metadata: {
          description: formData.description || ''
        }
      };

      await campaignsAPI.updateCampaign(id, payload);
      toast.success('Campaign updated successfully');
      router.push(`/wa-marketing/campaigns/${id}`);
    } catch (error) {
      console.error('Campaign update failed:', error);
      toast.error(error.response?.data?.message || 'Failed to update campaign');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6 py-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-sm text-gray-400 hover:text-white"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" /> Back
          </button>
          <Button onClick={handleSubmit} disabled={saving} variant="primary">
            {saving ? 'Saving...' : 'Save Campaign'}
          </Button>
        </div>

        <div className="bg-card border border-border/50 rounded-xl p-6 space-y-6">
          <div>
            <label className="block text-sm text-gray-300 mb-2">Campaign Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-[#0E1117] border border-border/50 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-[#0E1117] border border-border/50 rounded-lg px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Template</label>
            <select
              value={formData.templateName}
              onChange={(e) => setFormData({ ...formData, templateName: e.target.value })}
              className="w-full bg-[#0E1117] border border-border/50 rounded-lg px-3 py-2 text-white"
            >
              <option value="">Select template</option>
              {templates.map((template) => (
                <option key={template._id || template.id || template.name} value={template.name}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Audience</label>
            <div className="flex items-center gap-4 mb-3">
              <label className="text-sm text-white inline-flex items-center gap-2">
                <input
                  type="radio"
                  checked={formData.audienceType === 'all'}
                  onChange={() => setFormData({ ...formData, audienceType: 'all' })}
                />
                All contacts
              </label>
              <label className="text-sm text-white inline-flex items-center gap-2">
                <input
                  type="radio"
                  checked={formData.audienceType === 'manual'}
                  onChange={() => setFormData({ ...formData, audienceType: 'manual' })}
                />
                Selected contacts
              </label>
            </div>

            {formData.audienceType === 'manual' && (
              <div className="max-h-52 overflow-y-auto border border-border/30 rounded-lg divide-y divide-border/20">
                {leads.map((lead) => {
                  const leadId = (lead._id || lead.id || '').toString();
                  const selected = formData.selectedLeadIds.includes(leadId);
                  return (
                    <label key={leadId} className="flex items-center gap-3 px-3 py-2 text-sm text-white cursor-pointer hover:bg-white/5">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({ ...formData, selectedLeadIds: [...formData.selectedLeadIds, leadId] });
                          } else {
                            setFormData({ ...formData, selectedLeadIds: formData.selectedLeadIds.filter((id) => id !== leadId) });
                          }
                        }}
                      />
                      <span>{lead.name || 'Unknown'} ({lead.phone || 'No phone'})</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Delivery</label>
            <div className="flex items-center gap-4 mb-3">
              <label className="text-sm text-white inline-flex items-center gap-2">
                <input
                  type="radio"
                  checked={formData.isImmediate}
                  onChange={() => setFormData({ ...formData, isImmediate: true })}
                />
                Launch immediately
              </label>
              <label className="text-sm text-white inline-flex items-center gap-2">
                <input
                  type="radio"
                  checked={!formData.isImmediate}
                  onChange={() => setFormData({ ...formData, isImmediate: false })}
                />
                Schedule
              </label>
            </div>

            {!formData.isImmediate && (
              <input
                type="datetime-local"
                value={formData.scheduledAt}
                onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                className="bg-[#0E1117] border border-border/50 rounded-lg px-3 py-2 text-white"
              />
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
