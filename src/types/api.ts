export interface ApiSuccess<T> {
  data: T;
  error: null;
}

export interface ApiErrorBody {
  message: string;
  code: string;
  fields?: Record<string, string>;
}

export interface ApiErrorResponse {
  data: null;
  error: ApiErrorBody;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiErrorResponse;
