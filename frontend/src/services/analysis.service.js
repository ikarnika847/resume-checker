import { api } from './api.js';

export const analysisService = {
  async generateReport(formData) {
    const { data } = await api.post('/analysis/generate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.report;
  },

  async listReports(query = '') {
    const { data } = await api.get('/analysis', {
      params: query ? { q: query } : undefined,
    });
    return data.data.reports;
  },

  async getReportById(id) {
    const { data } = await api.get(`/analysis/${id}`);
    return data.data.report;
  },

  async deleteReport(id) {
    await api.delete(`/analysis/${id}`);
  },

  async submitMockAnswer(reportId, payload) {
    const { data } = await api.post(`/analysis/${reportId}/mock-answer`, payload);
    return data.data;
  },

  async generateTopicGuidelines(reportId, regenerate = false) {
    const { data } = await api.post(
      `/analysis/${reportId}/topic-guidelines`,
      {},
      { params: regenerate ? { regenerate: 'true' } : undefined }
    );
    return data.data.interviewTopicGuidelines;
  },

  async generateTailoredDraft(reportId, regenerate = false) {
    const { data } = await api.post(
      `/analysis/${reportId}/resume-draft`,
      {},
      { params: regenerate ? { regenerate: 'true' } : undefined }
    );
    return data.data.tailoredResumeData;
  },

  async updateTailoredResumeData(reportId, resumeData) {
    const { data } = await api.patch(`/analysis/${reportId}/resume-data`, resumeData);
    return data.data.tailoredResumeData;
  },

  async downloadResumePdf(reportId) {
    const response = await api.post(
      `/analysis/${reportId}/resume-pdf`,
      {},
      { responseType: 'blob' }
    );
    const contentDisposition = response.headers['content-disposition'] || '';
    const match = contentDisposition.match(/filename="([^"]+)"/);
    const filename = match?.[1] || 'ats-tailored-resume.pdf';

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
