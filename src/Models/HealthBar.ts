import Phaser from 'phaser'
import colors from '@/modules/colors'

export default class HealthBar {
    private healthBar: Phaser.GameObjects.Graphics
    private maxHealth: number

    public constructor(private parentSprite: Phaser.GameObjects.Sprite, maxHealth: number = 100) {
        this.healthBar = this.parentSprite.scene.add.graphics()
        this.maxHealth = maxHealth
    }

    public draw(health: number, maxHealth?: number): void {
        this.healthBar.clear()

        const max = maxHealth ?? this.maxHealth
        const x = this.parentSprite.x - 25
        const y = this.parentSprite.y - 70
        const barWidth = 60
        const barHeight = 8
        const healthWidth = Math.max(0, barWidth * (health / max))
        const radius = 4

        // Фон
        this.healthBar.fillStyle(colors.black, 1)
        this.healthBar.fillRoundedRect(x, y, barWidth, barHeight, radius)

        // Полоска здоровья
        if (healthWidth > 2) {
            this.healthBar.fillStyle(this.activeColor(health, max), 1)
            this.healthBar.fillRoundedRect(x + 1, y + 1, healthWidth - 2, barHeight - 2, radius)
        }

        this.healthBar.setDepth(100)
    }

    public destroy(): void {
        if (this.healthBar) {
            this.healthBar.clear()
            this.healthBar.destroy()
        }
    }

    private activeColor(health: number, maxHealth: number): number {
        const percent = (health / maxHealth) * 100
        if (percent > 60) {
            return colors.green
        }

        return percent > 30 ? colors.orange : colors.red
    }
}
