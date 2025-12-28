import Phaser from 'phaser'
import { scene, WIDTH, HEIGHT } from '@/config'
import { getAllLevels, LevelConfig } from '@/modules/levels'
import colors from '@/modules/colors'

export default class LevelSelectScene extends Phaser.Scene {
    public constructor() {
        super(scene.LevelSelectScene)
    }

    public create(): void {
        // Фон
        this.add.rectangle(0, 0, WIDTH, HEIGHT, colors.darkGreen)
            .setOrigin(0, 0)

        // Заголовок
        this.add.text(WIDTH / 2, 80, 'SELECT LEVEL', {
            fontSize: '64px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5)

        // Получаем уровни
        const levels = getAllLevels()

        // Рисуем карточки уровней
        const cardWidth = 350
        const cardHeight = 200
        const gap = 50
        const startX = (WIDTH - (cardWidth * 2 + gap)) / 2 + cardWidth / 2
        const startY = 250

        levels.forEach((level, index) => {
            const col = index % 2
            const row = Math.floor(index / 2)
            const x = startX + col * (cardWidth + gap)
            const y = startY + row * (cardHeight + gap)

            this.createLevelCard(x, y, cardWidth, cardHeight, level)
        })

        // Кнопка назад
        const backBtn = this.add.text(100, HEIGHT - 80, '← Back', {
            fontSize: '32px',
            color: '#ffffff',
            backgroundColor: '#333333',
            padding: { x: 20, y: 10 },
        })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.scene.start(scene.StartScene))
            .on('pointerover', () => backBtn.setStyle({ backgroundColor: '#555555' }))
            .on('pointerout', () => backBtn.setStyle({ backgroundColor: '#333333' }))
    }

    private createLevelCard(x: number, y: number, width: number, height: number, level: LevelConfig): void {
        const isLocked = !level.unlocked

        // Карточка
        const card = this.add.rectangle(x, y, width, height, isLocked ? 0x444444 : 0x336633, 1)
            .setStrokeStyle(3, isLocked ? 0x666666 : 0x88ff88)

        if (!isLocked) {
            card.setInteractive({ useHandCursor: true })
                .on('pointerover', () => {
                    card.setFillStyle(0x448844)
                    card.setScale(1.05)
                })
                .on('pointerout', () => {
                    card.setFillStyle(0x336633)
                    card.setScale(1)
                })
                .on('pointerdown', () => {
                    this.sound.play('buttonClick', { volume: 0.3 })
                    this.scene.start(scene.GameScene, { levelId: level.id })
                })
        }

        // Номер уровня
        this.add.text(x, y - 60, `Level ${level.id}`, {
            fontSize: '28px',
            color: isLocked ? '#888888' : '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5)

        // Название
        this.add.text(x, y - 25, level.name, {
            fontSize: '24px',
            color: isLocked ? '#666666' : '#ffff00',
        }).setOrigin(0.5)

        // Описание
        this.add.text(x, y + 10, level.description, {
            fontSize: '16px',
            color: isLocked ? '#555555' : '#cccccc',
        }).setOrigin(0.5)

        // Волны
        this.add.text(x, y + 40, `${level.waves} waves`, {
            fontSize: '18px',
            color: isLocked ? '#555555' : '#88ff88',
        }).setOrigin(0.5)

        // Звёзды
        this.drawStars(x, y + 70, level.stars, isLocked)

        // Замок если заблокировано
        if (isLocked) {
            this.add.text(x, y, '🔒', {
                fontSize: '48px',
            }).setOrigin(0.5).setAlpha(0.7)
        }
    }

    private drawStars(x: number, y: number, count: number, isLocked: boolean): void {
        const starSpacing = 30

        for (let i = 0; i < 3; i++) {
            const starX = x + (i - 1) * starSpacing
            const isFilled = i < count

            this.add.text(starX, y, '★', {
                fontSize: '24px',
                color: isLocked ? '#444444' : (isFilled ? '#ffff00' : '#666666'),
            }).setOrigin(0.5)
        }
    }
}
