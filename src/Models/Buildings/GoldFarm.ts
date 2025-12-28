import Phaser from 'phaser'
import GameScene from '@/Scenes/GameScene'
import { events } from '@/config'

const BASE_GOLD_INTERVAL = 3000 // генерирует золото каждые 3 секунды
const BASE_GOLD_AMOUNT = 5 // сколько золота за раз
const MAX_LEVEL = 5

export default class GoldFarm extends Phaser.GameObjects.Container {
    public static readonly price = 25
    private intervalId?: number
    private graphics: Phaser.GameObjects.Graphics
    public level: number = 1
    private levelText?: Phaser.GameObjects.Text
    private goldAmount: number = BASE_GOLD_AMOUNT
    private goldInterval: number = BASE_GOLD_INTERVAL
    private lastUpgradeTime: number = 0

    constructor(
        public readonly scene: GameScene,
        public readonly x: number,
        public readonly y: number,
    ) {
        super(scene, x, y)
        this.graphics = scene.add.graphics()
    }

    public static spawn(scene: GameScene, x: number, y: number): GoldFarm {
        const farm = new GoldFarm(scene, x, y)
        farm.create()
        return farm
    }

    public get price(): number {
        return GoldFarm.price
    }

    public get upgradeCost(): number {
        return Math.floor(GoldFarm.price * 0.5 * this.level)
    }

    public create(): void {
        this.setPosition(this.x, this.y)
        this.scene.add.existing(this)

        this.drawFarm()
        this.startGoldGeneration()

        // Уровень
        this.levelText = this.scene.add.text(this.x - 10, this.y - 80, `Lv.${this.level}`, {
            color: '#ffd700',
            fontSize: '16px',
            stroke: '#000',
            strokeThickness: 3,
        }).setDepth(10)

        // Интерактивная зона
        const hitArea = this.scene.add.rectangle(this.x, this.y, 80, 70, 0x000000, 0)
        hitArea.setInteractive()
        hitArea.on('pointerover', () => this.onHover())
        hitArea.on('pointerout', () => this.onHoverOut())
        hitArea.on('pointerdown', () => this.onUpgrade())
    }

    private onHover(): void {
        if (this.level < MAX_LEVEL) {
            this.levelText?.setText(`Lv.${this.level} → ${this.upgradeCost}g`)
        } else {
            this.levelText?.setText(`MAX`)
        }
    }

    private onHoverOut(): void {
        this.levelText?.setText(`Lv.${this.level}`)
    }

    private onUpgrade(): void {
        if (this.level >= MAX_LEVEL) return

        // Защита от множественных кликов (300мс кулдаун)
        const now = Date.now()
        if (now - this.lastUpgradeTime < 300) {
            return
        }
        this.lastUpgradeTime = now

        this.scene.events.emit(events.buildingUpgradeRequested, this)
    }

    public upgrade(): void {
        if (this.level >= MAX_LEVEL) return

        this.level++
        this.goldAmount = BASE_GOLD_AMOUNT + (this.level - 1) * 2 // +2 за уровень
        this.goldInterval = Math.max(1500, BASE_GOLD_INTERVAL - (this.level - 1) * 300) // быстрее

        // Перезапуск генерации с новым интервалом
        if (this.intervalId) {
            clearInterval(this.intervalId)
        }
        this.startGoldGeneration()

        // Обновляем текст
        this.levelText?.setText(`Lv.${this.level}`)

        // Визуальный эффект
        this.scene.sound.play('buildingCompletedSound', { volume: 0.3 })

        // Показываем улучшение
        const upgradeText = this.scene.add.text(this.x, this.y - 90, `+${this.goldAmount}g / ${(this.goldInterval/1000).toFixed(1)}s`, {
            color: '#00ff00',
            fontSize: '18px',
            fontStyle: 'bold',
            stroke: '#000',
            strokeThickness: 3,
        }).setOrigin(0.5)

        this.scene.tweens.add({
            targets: upgradeText,
            y: this.y - 130,
            alpha: 0,
            duration: 1500,
            onComplete: () => upgradeText.destroy(),
        })

        // Перерисовываем с новым цветом
        this.drawFarm()
    }

    private drawFarm(): void {
        const g = this.graphics
        g.clear()

        // Цвет зависит от уровня
        const colors = [0x8b4513, 0x9b5523, 0xab6533, 0xbb7543, 0xcb8553]
        const roofColors = [0x654321, 0x755331, 0x856341, 0x957351, 0xa58361]

        // Основание (деревянный домик)
        g.fillStyle(colors[this.level - 1])
        g.fillRect(this.x - 40, this.y - 20, 80, 50)

        // Крыша
        g.fillStyle(roofColors[this.level - 1])
        g.fillTriangle(
            this.x - 50, this.y - 20,
            this.x, this.y - 60,
            this.x + 50, this.y - 20
        )

        // Золотые монеты (больше на высоких уровнях)
        g.fillStyle(0xffd700)
        const coinCount = 2 + this.level
        for (let i = 0; i < Math.min(coinCount, 6); i++) {
            const cx = this.x - 20 + (i % 3) * 20
            const cy = this.y + 5 + Math.floor(i / 3) * 15
            g.fillCircle(cx, cy, 10 + this.level)
        }

        // Блики на монетах
        g.fillStyle(0xffec8b)
        g.fillCircle(this.x - 18, this.y + 2, 4)
        g.fillCircle(this.x + 2, this.y + 2, 4)
    }

    private startGoldGeneration(): void {
        this.intervalId = window.setInterval(() => {
            this.scene.events.emit(events.goldGenerated, this.goldAmount)
            this.showGoldPopup()
            this.animateCoins()
        }, this.goldInterval)
    }

    private animateCoins(): void {
        this.scene.tweens.add({
            targets: this,
            y: this.y - 10,
            duration: 150,
            yoyo: true,
            ease: 'Bounce.easeOut',
            onUpdate: () => this.drawFarm()
        })
    }

    private showGoldPopup(): void {
        const text = this.scene.add.text(this.x, this.y - 70, `+${this.goldAmount}`, {
            color: '#ffd700',
            fontSize: '28px',
            fontStyle: 'bold',
            stroke: '#000',
            strokeThickness: 3,
        }).setOrigin(0.5)

        this.scene.tweens.add({
            targets: text,
            y: this.y - 120,
            alpha: 0,
            duration: 1500,
            onComplete: () => text.destroy(),
        })
    }

    public destroy(): void {
        if (this.intervalId) {
            clearInterval(this.intervalId)
        }
        this.graphics.destroy()
        super.destroy()
    }

    public update(): void {
        // GoldFarm не требует update каждый кадр
    }
}
