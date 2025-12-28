export interface LevelConfig {
    id: number
    name: string
    description: string
    waves: number
    startGold: number
    enemyMultiplier: number // множитель количества врагов
    // Позиции placeholder'ов для этого уровня
    placeholders: Array<{ x: number; y: number }>
    // Путь врагов (точки)
    pathOffset: number // смещение пути
    unlocked: boolean
    stars: number // 0-3
}

// Конфигурация уровней
export const levels: LevelConfig[] = [
    {
        id: 1,
        name: 'Green Valley',
        description: 'Peaceful meadow under attack',
        waves: 5,
        startGold: 60,
        enemyMultiplier: 0.8,
        placeholders: [
            { x: 1050, y: 200 },
            { x: 1150, y: 200 },
            { x: 1250, y: 200 },
            { x: 950, y: 350 },
            { x: 1050, y: 350 },
            { x: 1150, y: 350 },
            { x: 1250, y: 350 },
            { x: 850, y: 500 },
            { x: 950, y: 500 },
            { x: 1050, y: 500 },
            { x: 550, y: 650 },
            { x: 650, y: 650 },
            { x: 750, y: 650 },
        ],
        pathOffset: 0,
        unlocked: true,
        stars: 0,
    },
    {
        id: 2,
        name: 'Desert Pass',
        description: 'Hot sands and fierce enemies',
        waves: 8,
        startGold: 50,
        enemyMultiplier: 1.0,
        placeholders: [
            { x: 1100, y: 180 },
            { x: 1200, y: 180 },
            { x: 1300, y: 180 },
            { x: 1000, y: 320 },
            { x: 1100, y: 320 },
            { x: 1200, y: 320 },
            { x: 900, y: 460 },
            { x: 1000, y: 460 },
            { x: 1100, y: 460 },
            { x: 700, y: 600 },
            { x: 800, y: 600 },
            { x: 900, y: 600 },
            { x: 500, y: 700 },
            { x: 600, y: 700 },
            { x: 700, y: 700 },
        ],
        pathOffset: 50,
        unlocked: false,
        stars: 0,
    },
    {
        id: 3,
        name: 'Frozen Peaks',
        description: 'Ice cold battlefield',
        waves: 10,
        startGold: 45,
        enemyMultiplier: 1.2,
        placeholders: [
            { x: 1150, y: 150 },
            { x: 1250, y: 150 },
            { x: 1350, y: 150 },
            { x: 1050, y: 280 },
            { x: 1150, y: 280 },
            { x: 1250, y: 280 },
            { x: 1350, y: 280 },
            { x: 950, y: 420 },
            { x: 1050, y: 420 },
            { x: 1150, y: 420 },
            { x: 800, y: 560 },
            { x: 900, y: 560 },
            { x: 1000, y: 560 },
            { x: 600, y: 680 },
            { x: 700, y: 680 },
            { x: 800, y: 680 },
            { x: 400, y: 750 },
            { x: 500, y: 750 },
        ],
        pathOffset: 100,
        unlocked: false,
        stars: 0,
    },
    {
        id: 4,
        name: 'Volcanic Hell',
        description: 'The ultimate challenge',
        waves: 15,
        startGold: 40,
        enemyMultiplier: 1.5,
        placeholders: [
            { x: 1100, y: 130 },
            { x: 1200, y: 130 },
            { x: 1300, y: 130 },
            { x: 1400, y: 130 },
            { x: 1000, y: 260 },
            { x: 1100, y: 260 },
            { x: 1200, y: 260 },
            { x: 1300, y: 260 },
            { x: 900, y: 390 },
            { x: 1000, y: 390 },
            { x: 1100, y: 390 },
            { x: 1200, y: 390 },
            { x: 750, y: 520 },
            { x: 850, y: 520 },
            { x: 950, y: 520 },
            { x: 1050, y: 520 },
            { x: 550, y: 650 },
            { x: 650, y: 650 },
            { x: 750, y: 650 },
            { x: 850, y: 650 },
            { x: 400, y: 780 },
            { x: 500, y: 780 },
            { x: 600, y: 780 },
        ],
        pathOffset: 150,
        unlocked: false,
        stars: 0,
    },
]

// Сохранение прогресса в localStorage
export function saveLevelProgress(levelId: number, stars: number): void {
    const progress = getLevelProgress()

    const currentStars = progress[levelId] as number || 0
    if (currentStars < stars) {
        progress[levelId] = stars
    }

    // Разблокируем следующий уровень
    if (levelId < levels.length) {
        progress[`unlocked_${levelId + 1}`] = true
    }

    localStorage.setItem('td_progress', JSON.stringify(progress))
}

export function getLevelProgress(): Record<string, number | boolean> {
    try {
        const saved = localStorage.getItem('td_progress')
        return saved ? JSON.parse(saved) : {}
    } catch {
        return {}
    }
}

export function getLevelConfig(levelId: number): LevelConfig | undefined {
    const config = levels.find(l => l.id === levelId)
    if (!config) return undefined

    const progress = getLevelProgress()

    return {
        ...config,
        stars: (progress[levelId] as number) || 0,
        unlocked: levelId === 1 || !!progress[`unlocked_${levelId}`],
    }
}

export function getAllLevels(): LevelConfig[] {
    const progress = getLevelProgress()

    return levels.map(level => ({
        ...level,
        stars: (progress[level.id] as number) || 0,
        unlocked: level.id === 1 || !!progress[`unlocked_${level.id}`],
    }))
}
