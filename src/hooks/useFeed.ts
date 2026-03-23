import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as feedApi from '../api/feed';
import { useSettingsStore } from '../store/settings.store';

export function useFeed() {
  const { targetLang, contentTypes } = useSettingsStore();
  const queryClient = useQueryClient();

  const feedQuery = useQuery({
    queryKey: ['feed', targetLang, contentTypes],
    queryFn: async () => {
      const response = await feedApi.getFeed({
        lang: targetLang,
        types: contentTypes,
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      return response.data;
    },
  });

  const refetch = () =>
    queryClient.invalidateQueries({ queryKey: ['feed', targetLang, contentTypes] });

  return {
    ...feedQuery,
    refetch,
  };
}
