// src/hooks/useAcademy.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAcademyPage, saveAcademyPage } from '../services/academy.js';

export const ACADEMY_QUERY_KEY = ['academy'];

export function useAcademy() {
  return useQuery({
    queryKey: ACADEMY_QUERY_KEY,
    queryFn: fetchAcademyPage,
  });
}

export function useSaveAcademy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveAcademyPage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACADEMY_QUERY_KEY });
    },
  });
}
