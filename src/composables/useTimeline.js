import { ref, computed } from 'vue'

export function useTimeline() {
  const timelineData = ref(null)
  const quarters = ref([])
  const activeItem = ref(null)
  const isBladeOpen = ref(false)
  const selectedUseCase = ref(null)
  const clientName = ref('')

  // Helper function to get quarter from date
  function getQuarter(dateString) {
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const quarter = Math.ceil(month / 3)
    return { year, quarter, id: `q${quarter}-${year}` }
  }

  // Helper function to format quarter description
  function formatQuarterDesc(q) {
    const months = [
      ['Jan - Mar', 'Apr - Jun', 'Jul - Sep', 'Oct - Dec']
    ]
    return months[0][q.quarter - 1]
  }

  // Calculate quarters from use cases
  function calculateQuarters(useCases) {
    const quarterSet = new Set()

    useCases.forEach(useCase => {
      const startDate = new Date(useCase.startDate)
      const endDate = new Date(useCase.endDate)

      let currentDate = new Date(startDate)
      while (currentDate <= endDate) {
        const q = getQuarter(currentDate.toISOString().split('T')[0])
        quarterSet.add(q.id)
        currentDate.setMonth(currentDate.getMonth() + 3)
      }
    })

    const quarterArray = Array.from(quarterSet).map(id => {
      const [q, year] = id.split('-')
      const quarter = parseInt(q.substring(1))
      return {
        id,
        year: parseInt(year),
        quarter,
        label: `Q${quarter} ${year}`,
        description: formatQuarterDesc({ quarter })
      }
    })

    quarterArray.sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year
      return a.quarter - b.quarter
    })

    return quarterArray
  }

  // Calculate timeline bounds
  function getTimelineBounds() {
    if (!timelineData.value) return { minDate: new Date(), maxDate: new Date() }

    const allDates = timelineData.value.useCases.flatMap(uc => [
      new Date(uc.startDate),
      new Date(uc.endDate)
    ])

    const minDate = new Date(Math.min(...allDates))
    const maxDate = new Date(Math.max(...allDates))

    return { minDate, maxDate }
  }

  // Convert date to timeline position (pixels)
  function dateToPosition(dateString, quarterGroups = {}) {
    const date = new Date(dateString)
    const quarter = getQuarter(dateString)

    const quarterIndex = quarters.value.findIndex(q => q.id === quarter.id)
    if (quarterIndex === -1) return 140

    const cardWidth = 280
    const staggerOffset = 140 // horizontal offset between cards in same quarter
    const quarterGap = 200 // gap between quarters
    const startOffset = 140

    // Calculate position by accumulating widths of previous quarters
    let position = startOffset

    for (let i = 0; i < quarterIndex; i++) {
      const qId = quarters.value[i].id
      const cardsInQuarter = quarterGroups[qId]?.length || 0
      const quarterWidth = cardsInQuarter > 0
        ? cardWidth + (cardsInQuarter - 1) * staggerOffset
        : 0
      position += quarterWidth + quarterGap
    }

    return position
  }

  // Calculate phase indicators for a use case
  function calculatePhaseIndicators(startDate, endDate) {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const { minDate, maxDate } = getTimelineBounds()

    const totalDuration = maxDate - minDate
    const useCaseDuration = end - start
    const ratio = useCaseDuration / totalDuration

    const dots = []
    for (let i = 0; i < 3; i++) {
      const threshold = (i + 1) / 4
      dots.push(ratio >= threshold)
    }

    return dots
  }

  // Load timeline data
  async function loadTimelineData() {
    try {
      const response = await fetch('/usecases.json')
      const data = await response.json()
      timelineData.value = data
      clientName.value = data.clientName || ''
      quarters.value = calculateQuarters(data.useCases)
      return data
    } catch (error) {
      console.error('Error loading timeline data:', error)
      throw error
    }
  }

  // Get years for year markers (only years where Q1 exists)
  const years = computed(() => {
    if (!quarters.value.length) return []
    // Only return years where Q1 is present in the quarters array
    return quarters.value
      .filter(q => q.quarter === 1)
      .map(q => q.year)
  })

  // Toggle preview
  function togglePreview(useCaseId) {
    if (activeItem.value === useCaseId) {
      activeItem.value = null
    } else {
      activeItem.value = useCaseId
    }
  }

  // Open blade
  function openBlade(useCaseId) {
    const index = timelineData.value?.useCases.findIndex(uc => uc.id === useCaseId)
    if (index !== undefined && index !== -1) {
      selectedUseCase.value = {
        ...timelineData.value.useCases[index],
        displayIndex: index + 1
      }
      isBladeOpen.value = true
      document.body.style.overflow = 'hidden'
    }
  }

  // Close blade
  function closeBlade() {
    isBladeOpen.value = false
    selectedUseCase.value = null
    document.body.style.overflow = ''
  }

  return {
    timelineData,
    quarters,
    years,
    activeItem,
    isBladeOpen,
    selectedUseCase,
    clientName,
    loadTimelineData,
    getQuarter,
    dateToPosition,
    calculatePhaseIndicators,
    togglePreview,
    openBlade,
    closeBlade
  }
}
