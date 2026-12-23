import { useQuery } from '@tanstack/react-query'
import { magazinesQuery } from '@/lib/queries'

export function useMagazines() {
  return useQuery(magazinesQuery())
}
