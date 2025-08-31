const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  count?: number;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
    // Try to get token from localStorage if available
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  }

  getToken() {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache',
      ...options.headers as Record<string, string>,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      console.log('Making API request to:', url)
      console.log('Request options:', { method: options.method || 'GET', headers })
      
      const response = await fetch(url, {
        ...options,
        headers,
      });

      console.log('Response status:', response.status)
      console.log('Response headers:', response.headers)

      // Handle 304 Not Modified responses
      if (response.status === 304) {
        // For 304 responses, return cached data or empty success response
        return {
          success: true,
          data: undefined,
          message: 'Not modified'
        } as ApiResponse<T>;
      }

      // Only try to parse JSON if there's a response body
      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = { success: response.ok };
      }

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth methods
  async login(username: string, password: string) {
    return this.request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async register(username: string, password: string, role: string = 'user') {
    return this.request<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, role }),
    });
  }

  async logout() {
    const result = await this.request('/auth/logout', {
      method: 'POST',
    });
    this.clearToken();
    return result;
  }

  async getProfile() {
    return this.request<any>('/auth/profile');
  }

  // Sites methods
  async getSites() {
    return this.request<any[]>('/sites');
  }

  async getSite(id: number) {
    return this.request<any>(`/sites/${id}`);
  }

  async createSite(siteData: {
    name: string;
    url: string;
    countries: string[];
    carriers: string[];
    messages: number;
    is_active?: boolean;
    priority?: 'high' | 'medium' | 'low';
  }) {
    return this.request<any>('/sites', {
      method: 'POST',
      body: JSON.stringify(siteData),
    });
  }

  async updateSite(
    id: number,
    siteData: {
      name: string;
      url: string;
      countries: string[];
      carriers: string[];
      messages: number;
      is_active?: boolean;
      priority?: 'high' | 'medium' | 'low';
    }
  ) {
    return this.request<any>(`/sites/${id}`, {
      method: 'PUT',
      body: JSON.stringify(siteData),
    });
  }

  async deleteSite(id: number) {
    return this.request(`/sites/${id}`, {
      method: 'DELETE',
    });
  }

  // Panel members methods
  async getPanelMembers() {
    return this.request<any[]>('/panels');
  }

  async getPanelMember(id: number) {
    return this.request<any>(`/panels/${id}`);
  }

  async createPanelMember(memberData: {
    name: string;
    role: string;
    photo?: string;
  }) {
    return this.request<any>('/panels', {
      method: 'POST',
      body: JSON.stringify(memberData),
    });
  }

  async updatePanelMember(
    id: number,
    memberData: {
      name: string;
      role: string;
      photo?: string;
    }
  ) {
    return this.request<any>(`/panels/${id}`, {
      method: 'PUT',
      body: JSON.stringify(memberData),
    });
  }

  async deletePanelMember(id: number) {
    return this.request(`/panels/${id}`, {
      method: 'DELETE',
    });
  }

  // Upload profile photo
  async uploadProfilePhoto(file: File) {
    const formData = new FormData();
    formData.append('photo', file);

    const url = `${this.baseUrl}/panels/upload-photo`;
    const headers: Record<string, string> = {};

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Photo upload failed:', error);
      throw error;
    }
  }

  // Monthly data methods
  async addMonthlyData(
    memberId: number,
    monthlyData: {
      month: string;
      datesWorked: number;
      workingHours: number;
      payout: number;
      totalPaid: number;
      payDate: string;
    }
  ) {
    return this.request<any>(`/panels/${memberId}/monthly-data`, {
      method: 'POST',
      body: JSON.stringify(monthlyData),
    });
  }

  async updateMonthlyData(
    dataId: number,
    monthlyData: {
      month: string;
      datesWorked: number;
      workingHours: number;
      payout: number;
      totalPaid: number;
      payDate: string;
    }
  ) {
    return this.request<any>(`/panels/monthly-data/${dataId}`, {
      method: 'PUT',
      body: JSON.stringify(monthlyData),
    });
  }

  async deleteMonthlyData(memberId: number, monthlyDataId: number) {
    return this.request(`/panels/${memberId}/monthly/${monthlyDataId}`, {
      method: 'DELETE',
    });
  }

  // Messages API methods
  async getMessages() {
    return this.request<any[]>('/messages');
  }

  // Monthly Data endpoints
  async createMonthlyData(
    memberId: number,
    monthlyData: {
      month: string;
      datesWorked: number;
      workingHours: number;
      payout: number;
      totalPaid: number;
      payDate: string;
    }
  ) {
    // Backend expects camelCase field names
    return this.request<any>(`/panels/${memberId}/monthly-data`, {
      method: 'POST',
      body: JSON.stringify(monthlyData),
    });
  }

  async getMonthlyData(memberId: number) {
    return this.request<any[]>(`/panels/${memberId}/monthly-data`);
  }

  // Messages endpoints
  async getAllMessages() {
    return this.request<any[]>('/messages/admin');
  }

  async getMessage(id: number) {
    return this.request<any>(`/messages/${id}`);
  }

  async createMessage(messageData: {
    title: string;
    content: string;
    type?: 'general' | 'announcement' | 'alert' | 'info';
    priority?: number;
    is_active?: boolean;
  }) {
    return this.request<any>('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async updateMessage(
    id: number,
    messageData: {
      title: string;
      content: string;
      type?: 'general' | 'announcement' | 'alert' | 'info';
      priority?: number;
      is_active?: boolean;
    }
  ) {
    return this.request<any>(`/messages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(messageData),
    });
  }

  async deleteMessage(id: number) {
    return this.request(`/messages/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleMessage(id: number) {
    return this.request<any>(`/messages/${id}/toggle`, {
      method: 'PATCH',
    });
  }
}

// Create a singleton instance
export const apiClient = new ApiClient();

// Export the class for custom instances if needed
export default ApiClient;
