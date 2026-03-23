import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as reviewApi from '../api/review';

export function useReview() {
  const queryClient = useQueryClient();

  const dueQuery = useQuery({
    queryKey: ['review', 'due'],
    queryFn: async () => {
      const result = await reviewApi.getDueWords();
      if (result.error) {
        throw new Error(result.error.message);
      }
      return result.data;
    },
  });

  const statsQuery = useQuery({
    queryKey: ['review', 'stats'],
    queryFn: async () => {
      const result = await reviewApi.getReviewStats();
      if (result.error) {
        throw new Error(result.error.message);
      }
      return result.data;
    },
  });

  const submitMutation = useMutation({
    mutationFn: async ({
      wordId,
      rating,
    }: {
      wordId: string;
      rating: 'easy' | 'hard';
    }) => {
      const result = await reviewApi.submitResult(wordId, rating);
      if (result.error) {
        throw new Error(result.error.message);
      }
      return result.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['review', 'due'] });
      void queryClient.invalidateQueries({ queryKey: ['review', 'stats'] });
      void queryClient.invalidateQueries({ queryKey: ['words'] });
    },
  });

  return { dueQuery, statsQuery, submitMutation };
}
