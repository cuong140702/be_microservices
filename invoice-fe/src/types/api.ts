export interface ApiResponse<T> {
  message: string;
  data: T;
  processID?: string;
  statusCode: number;
  duration?: string;
}

export interface ApiErrorResponse {
  message: string | string[];
  statusCode?: number;
  error?: string;
}
