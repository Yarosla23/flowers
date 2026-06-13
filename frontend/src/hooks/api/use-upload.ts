import { useMutation } from "@tanstack/react-query";

import { api } from "@/lib/api";

type UploadResponse = {
  url: string;
  public_id: string;
};

export function useUploadFile() {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return (
        await api.post<UploadResponse>("/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
      ).data;
    },
  });
}
