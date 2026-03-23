import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as wordsApi from '../api/words';
import type { SaveWordBody } from '../api/words';
import Toast from 'react-native-toast-message';

export function useWords() {
  const queryClient = useQueryClient();

  const wordsQuery = useQuery({
    queryKey: ['words'],
    queryFn: async () => {
      const response = await wordsApi.getWords();

      if (response.error) {
        throw new Error(response.error.message);
      }

      return response.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (variables: SaveWordBody) => {
      return wordsApi.saveWord(variables);
    },
    onSuccess: (response) => {
      if (response.error?.code === 'DUPLICATE') {
        Toast.show({ type: 'info', text1: 'Already saved' });
        return;
      }

      if (response.data) {
        queryClient.invalidateQueries({ queryKey: ['words'] });
        queryClient.invalidateQueries({ queryKey: ['feed'] });
        queryClient.invalidateQueries({ queryKey: ['review', 'stats'] });
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return wordsApi.deleteWord(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['words'] });
      queryClient.invalidateQueries({ queryKey: ['review', 'stats'] });
    },
  });

  return {
    wordsQuery,
    saveMutation,
    deleteMutation,
  };
}
