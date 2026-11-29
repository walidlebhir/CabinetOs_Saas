export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
};
