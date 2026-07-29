import { apiClient, unwrap } from './client';
import type { MediaUploadResult } from '../types/media';
import type { ApiResponse } from '../types/api';

export const mediaApi = {
  upload: (file: File, onProgress?: (percent: number) => void) => {
    const form = new FormData();
    form.append('file', file);
    return unwrap<MediaUploadResult>(
      apiClient.post<ApiResponse<MediaUploadResult>>('/media/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (onProgress && event.total) {
            onProgress(Math.round((event.loaded / event.total) * 100));
          }
        },
      }),
    );
  },
};
