import { useEffect } from 'react'
import { fetchMarkets, fetchTags } from '../api/polymarket'
import type { FetchMarketsParams, MarketSort } from '../api/polymarket'
import useMarketStore from '../store/marketStore'

export default function useBrowseMarkets() {
  const browseMarkets = useMarketStore((state) => state.browseMarkets)
  const browsePage = useMarketStore((state) => state.browsePage)
  const browseTotalPages = useMarketStore((state) => state.browseTotalPages)
  const browseTagId = useMarketStore((state) => state.browseTagId)
  const availableTags = useMarketStore((state) => state.availableTags)
  const browseSort = useMarketStore((state) => state.browseSort)
  const browseAscending = useMarketStore((state) => state.browseAscending)
  const isBrowseLoading = useMarketStore((state) => state.isBrowseLoading)
  const browseError = useMarketStore((state) => state.browseError)
  const setBrowseMarkets = useMarketStore((state) => state.setBrowseMarkets)
  const setBrowsePage = useMarketStore((state) => state.setBrowsePage)
  const setBrowseTagId = useMarketStore((state) => state.setBrowseTagId)
  const setAvailableTags = useMarketStore((state) => state.setAvailableTags)
  const setBrowseSort = useMarketStore((state) => state.setBrowseSort)
  const setBrowseAscending = useMarketStore((state) => state.setBrowseAscending)
  const setIsBrowseLoading = useMarketStore((state) => state.setIsBrowseLoading)
  const setIsTagsLoading = useMarketStore((state) => state.setIsTagsLoading)
  const setBrowseError = useMarketStore((state) => state.setBrowseError)

  async function loadTags() {
    setIsTagsLoading(true)
    try {
      const tags = await fetchTags()
      setAvailableTags(tags)
    } finally {
      setIsTagsLoading(false)
    }
  }

  async function loadPage(page: number, tagId: number | null, sort: MarketSort, ascending: boolean) {
    setIsBrowseLoading(true)
    setBrowseError(null)
    try {
      const params: FetchMarketsParams = { page, tagId, sort, ascending }
      const result = await fetchMarkets(params)
      setBrowseMarkets(result.markets, result.totalPages)
      setBrowsePage(result.page)
    } catch (error) {
      console.error('Failed to load markets', error)
      const message = error instanceof Error ? error.message : 'Unknown error'
      setBrowseError(`Could not load Polymarket markets. ${message}`)
      setBrowseMarkets([], 1)
      setBrowsePage(1)
    } finally {
      setIsBrowseLoading(false)
    }
  }

  useEffect(() => {
    void loadTags()
    void loadPage(1, null, browseSort, browseAscending)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleTagChange(tagId: number | null) {
    setBrowseTagId(tagId)
    void loadPage(1, tagId, browseSort, browseAscending)
  }

  function handleSortChange(sort: MarketSort) {
    const ascending = sort === 'end_date'
    setBrowseSort(sort)
    setBrowseAscending(ascending)
    void loadPage(1, browseTagId, sort, ascending)
  }

  function handleNextPage() {
    if (browsePage >= browseTotalPages) return
    void loadPage(browsePage + 1, browseTagId, browseSort, browseAscending)
  }

  function handlePrevPage() {
    if (browsePage <= 1) return
    void loadPage(browsePage - 1, browseTagId, browseSort, browseAscending)
  }

  function handleGoToPage(page: number) {
    if (page < 1 || page > browseTotalPages) return
    void loadPage(page, browseTagId, browseSort, browseAscending)
  }

  return {
    markets: browseMarkets,
    page: browsePage,
    totalPages: browseTotalPages,
    tagId: browseTagId,
    availableTags,
    sort: browseSort,
    error: browseError,
    isLoading: isBrowseLoading,
    handleTagChange,
    handleSortChange,
    handleNextPage,
    handlePrevPage,
    handleGoToPage
  }
}
