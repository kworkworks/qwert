import * as React from "react"

// Обновленные контрольные точки для лучшей поддержки мобильных устройств
const MOBILE_BREAKPOINT = 768    // Небольшие устройства (телефоны)
const TABLET_BREAKPOINT = 1024   // Планшеты 
const LANDSCAPE_BREAKPOINT = 1280 // Десктопы
const SMALL_PHONE_BREAKPOINT = 375 // Очень маленькие телефоны (iPhone SE и подобные)

export function useScreenBreakpoints() {
  const [breakpoints, setBreakpoints] = React.useState({
    isMobile: false,
    isTablet: false,
    isLandscape: false,
    isDesktop: false,
    isSmallPhone: false,  // Новое состояние для очень маленьких телефонов
    orientation: '',
    windowWidth: 0,       // Сохраняем актуальную ширину окна
    windowHeight: 0       // Сохраняем актуальную высоту окна
  })

  React.useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const orientation = width > height ? 'landscape' : 'portrait'
      
      setBreakpoints({
        isMobile: width < MOBILE_BREAKPOINT,
        isTablet: width >= MOBILE_BREAKPOINT && width < TABLET_BREAKPOINT,
        isLandscape: orientation === 'landscape' && width < LANDSCAPE_BREAKPOINT,
        isDesktop: width >= LANDSCAPE_BREAKPOINT,
        isSmallPhone: width <= SMALL_PHONE_BREAKPOINT,
        orientation,
        windowWidth: width,
        windowHeight: height
      })
    }
    
    // Добавляем обработчик события изменения ориентации для мобильных устройств
    window.addEventListener('resize', handleResize)
    window.addEventListener('orientationchange', handleResize)
    handleResize()
    
    return () => {
      window.removeEventListener('resize', handleResize) 
      window.removeEventListener('orientationchange', handleResize)
    }
  }, [])

  return breakpoints
}

export function useIsMobile() {
  const { isMobile } = useScreenBreakpoints()
  return isMobile
}

// Новый хук для проверки маленьких телефонов
export function useIsSmallPhone() {
  const { isSmallPhone } = useScreenBreakpoints()
  return isSmallPhone
}
