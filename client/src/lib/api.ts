import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Load token from localStorage
    this.token = localStorage.getItem('authToken');
    if (this.token) {
      this.setAuthToken(this.token);
    }

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Clear token and redirect to login
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  setAuthToken(token: string) {
    this.token = token;
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('authToken', token);
  }

  clearAuthToken() {
    this.token = null;
    delete this.client.defaults.headers.common['Authorization'];
    localStorage.removeItem('authToken');
  }

  // Auth endpoints
  async signup(email: string, password: string, firstName: string, lastName: string, phone?: string) {
    const response = await this.client.post('/users/signup', {
      email,
      password,
      firstName,
      lastName,
      phone,
    });
    if (response.data.token) {
      this.setAuthToken(response.data.token);
    }
    return response.data;
  }

  async login(email: string, password: string) {
    const response = await this.client.post('/users/login', {
      email,
      password,
    });
    if (response.data.token) {
      this.setAuthToken(response.data.token);
    }
    return response.data;
  }

  async getProfile() {
    const response = await this.client.get('/users/profile');
    return response.data;
  }

  async updateProfile(data: any) {
    const response = await this.client.put('/users/profile', data);
    return response.data;
  }

  async changePassword(currentPassword: string, newPassword: string) {
    const response = await this.client.post('/users/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  }

  // Account endpoints
  async getAccounts() {
    const response = await this.client.get('/accounts');
    return response.data;
  }

  async getAccount(accountId: string) {
    const response = await this.client.get(`/accounts/${accountId}`);
    return response.data;
  }

  async createAccount(accountType: string, accountName?: string) {
    const response = await this.client.post('/accounts', {
      accountType,
      accountName,
    });
    return response.data;
  }

  async updateAccount(accountId: string, accountName: string) {
    const response = await this.client.put(`/accounts/${accountId}`, {
      accountName,
    });
    return response.data;
  }

  // Transaction endpoints
  async getTransactions(limit?: number, offset?: number) {
    const response = await this.client.get('/transactions', {
      params: { limit, offset },
    });
    return response.data;
  }

  async getAccountTransactions(accountId: string, limit?: number, offset?: number) {
    const response = await this.client.get(`/transactions/account/${accountId}`, {
      params: { limit, offset },
    });
    return response.data;
  }

  async transfer(fromAccountId: string, toAccountId: string, amount: number, description?: string) {
    const response = await this.client.post('/transactions/transfer', {
      fromAccountId,
      toAccountId,
      amount,
      description,
    });
    return response.data;
  }

  async recordTransaction(
    accountId: string,
    transactionType: string,
    amount: number,
    description?: string,
    merchantName?: string,
    merchantCategory?: string
  ) {
    const response = await this.client.post('/transactions/record', {
      accountId,
      transactionType,
      amount,
      description,
      merchantName,
      merchantCategory,
    });
    return response.data;
  }

  // Card endpoints
  async getCards() {
    const response = await this.client.get('/cards');
    return response.data;
  }

  async getCard(cardId: string) {
    const response = await this.client.get(`/cards/${cardId}`);
    return response.data;
  }

  async createCard(
    accountId: string,
    cardType: string,
    cardNetwork: string,
    cardholderName: string,
    expiryMonth: number,
    expiryYear: number
  ) {
    const response = await this.client.post('/cards', {
      accountId,
      cardType,
      cardNetwork,
      cardholderName,
      expiryMonth,
      expiryYear,
    });
    return response.data;
  }

  async updateCardStatus(cardId: string, status: string) {
    const response = await this.client.put(`/cards/${cardId}/status`, {
      status,
    });
    return response.data;
  }

  async setPrimaryCard(cardId: string) {
    const response = await this.client.put(`/cards/${cardId}/primary`);
    return response.data;
  }

  // Notification endpoints
  async getNotifications(unreadOnly?: boolean, limit?: number, offset?: number) {
    const response = await this.client.get('/notifications', {
      params: { unreadOnly, limit, offset },
    });
    return response.data;
  }

  async getUnreadCount() {
    const response = await this.client.get('/notifications/unread-count');
    return response.data;
  }

  async markNotificationAsRead(notificationId: string) {
    const response = await this.client.put(`/notifications/${notificationId}/read`);
    return response.data;
  }

  async markAllNotificationsAsRead() {
    const response = await this.client.put('/notifications/mark-all-read');
    return response.data;
  }

  async deleteNotification(notificationId: string) {
    const response = await this.client.delete(`/notifications/${notificationId}`);
    return response.data;
  }
}

export const apiClient = new ApiClient();
export default apiClient;
