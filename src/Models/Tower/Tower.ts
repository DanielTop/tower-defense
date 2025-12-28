import Phaser from 'phaser'
import Enemy from '@/Models/Enemy/Enemy'
import Projectile from '@/Models/Projectiles/Projectile'
import GameScene from '@/Scenes/GameScene'
import { SpriteKey } from '@/types'
import { events } from '@/config'

const MAX_LEVEL = 10

export default class Tower extends Phaser.GameObjects.Sprite {
    public level: number = 1
    private levelText?: Phaser.GameObjects.Text
    private rangeCircle?: Phaser.GameObjects.Graphics
    private sellButton?: Phaser.GameObjects.Text
    private currentRange: number
    private totalInvested: number = 0
    protected canTargetFlying: boolean = true // По умолчанию башни могут атаковать летающих
    private lastSellTime: number = 0
    private isUpgrading: boolean = false

    constructor(
        public readonly scene: GameScene,
        public readonly x: number,
        public readonly y: number,
        public readonly spriteKey: SpriteKey,
        public readonly enemies: Enemy[],
        public readonly projectile: Projectile,
        public readonly range: number,
        public readonly price: number,
    ) {
        super(scene, x, y, spriteKey)
        this.currentRange = range
        this.totalInvested = price
    }

    public get upgradeCost(): number {
        return Math.floor(this.price * 0.5 * this.level)
    }

    public get sellValue(): number {
        return Math.floor(this.totalInvested * 0.5)
    }

    public get damage(): number {
        return this.projectile.baseDamage * (1 + (this.level - 1) * 0.5)
    }

    public create(): void {
        this.setPosition(this.x, this.y)
        this.setInteractive()
        this.scene.add.existing(this)

        // Показываем уровень
        this.levelText = this.scene.add.text(this.x - 10, this.y - 70, `Lv.${this.level}`, {
            color: '#fff',
            fontSize: '16px',
            stroke: '#000',
            strokeThickness: 3,
        }).setDepth(10)

        // Создаём круг радиуса (показывается при наведении)
        this.rangeCircle = this.scene.add.graphics()
        this.rangeCircle.setVisible(false)

        // Кнопка продажи
        this.sellButton = this.scene.add.text(this.x + 30, this.y - 70, `Sell`, {
            color: '#ff4444',
            fontSize: '14px',
            backgroundColor: '#000000',
            padding: { x: 5, y: 3 },
            stroke: '#fff',
            strokeThickness: 1,
        })
            .setDepth(11)
            .setVisible(false)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', this.onSell, this)
            .on('pointerover', () => this.sellButton?.setStyle({ backgroundColor: '#ff0000' }))
            .on('pointerout', () => this.sellButton?.setStyle({ backgroundColor: '#000000' }))

        // Hover эффекты
        this.on('pointerover', this.onHover, this)
        this.on('pointerout', this.onHoverOut, this)
        this.on('pointerdown', this.onClick, this)
    }

    private onHover(): void {
        this.setTint(0x44ff44)

        // Показываем радиус
        if (this.rangeCircle) {
            this.rangeCircle.clear()
            this.rangeCircle.lineStyle(2, 0x00ff00, 0.5)
            this.rangeCircle.strokeCircle(this.x, this.y, this.currentRange)
            this.rangeCircle.setVisible(true)
        }

        // Показываем стоимость улучшения
        if (this.level < MAX_LEVEL) {
            this.levelText?.setText(`Lv.${this.level} → ${this.upgradeCost}g`)
        } else {
            this.levelText?.setText(`MAX`)
        }

        // Показываем кнопку продажи
        if (this.sellButton) {
            this.sellButton.setText(`Sell +${this.sellValue}g`)
            this.sellButton.setVisible(true)
        }
    }

    private onHoverOut(): void {
        this.clearTint()
        this.rangeCircle?.setVisible(false)
        this.sellButton?.setVisible(false)
        this.levelText?.setText(`Lv.${this.level}`)
    }

    private onClick(pointer: Phaser.Input.Pointer): void {
        // Левый клик - апгрейд
        if (pointer.leftButtonDown()) {
            this.onUpgrade()
        }
    }

    private onUpgrade(): void {
        if (this.level >= MAX_LEVEL || this.isUpgrading) {
            return
        }

        // Блокируем повторные клики
        this.isUpgrading = true
        this.scene.time.delayedCall(500, () => {
            this.isUpgrading = false
        })

        this.scene.events.emit(events.towerUpgradeRequested, this)
    }

    private onSell(): void {
        // Защита от множественных кликов
        const now = Date.now()
        if (now - this.lastSellTime < 300) {
            return
        }
        this.lastSellTime = now

        this.scene.events.emit(events.towerSold, this)
    }

    public sell(): void {
        // Визуальный эффект исчезновения
        this.scene.tweens.add({
            targets: this,
            alpha: 0,
            scale: 0.5,
            duration: 200,
            onComplete: () => this.cleanup(),
        })
    }

    private cleanup(): void {
        this.levelText?.destroy()
        this.rangeCircle?.destroy()
        this.sellButton?.destroy()
        this.projectile?.destroy()
        this.destroy()
    }

    public upgrade(): void {
        if (this.level >= MAX_LEVEL) return

        const cost = this.upgradeCost
        this.totalInvested += cost

        this.level++
        this.currentRange = this.range * (1 + (this.level - 1) * 0.1)
        this.projectile.upgradeDamage(this.level)

        // Визуальный эффект
        this.scene.tweens.add({
            targets: this,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 100,
            yoyo: true,
        })

        // Обновляем текст
        this.levelText?.setText(`Lv.${this.level}`)

        // Звук
        this.scene.sound.play('buildingCompletedSound', { volume: 0.3 })

        // Меняем цвет в зависимости от уровня
        const tints = [
            0xffffff, 0x88ff88, 0x44ff44, 0xffff00, 0xff8800,
            0xff4400, 0xff00ff, 0x00ffff, 0x8800ff, 0xff0000
        ]
        this.setTint(tints[this.level - 1] || 0xff0000)

        // Показываем +1
        const upgradeText = this.scene.add.text(this.x, this.y - 80, '+1 Level!', {
            color: '#00ff00',
            fontSize: '20px',
            fontStyle: 'bold',
            stroke: '#000',
            strokeThickness: 3,
        }).setOrigin(0.5)

        this.scene.tweens.add({
            targets: upgradeText,
            y: this.y - 120,
            alpha: 0,
            duration: 1000,
            onComplete: () => upgradeText.destroy(),
        })
    }

    public update(currentEnemies?: Enemy[]): void {
        this.shoot(currentEnemies || this.enemies)
    }

    private shoot(enemies: Enemy[]): void {
        const targetEnemy = this.getTargetEnemy(enemies)

        if (!targetEnemy) {
            return
        }

        this.projectile.shoot(targetEnemy, this)
    }

    private getTargetEnemy(enemies: Enemy[]): Enemy | null {
        for (const enemy of enemies) {
            if (!enemy.isAlive() || !enemy.active) {
                continue
            }

            // Проверяем, может ли башня атаковать летающих врагов
            if (enemy.flying && !this.canTargetFlying) {
                continue
            }

            const distance = Phaser.Math.Distance.Between(this.x, this.y, enemy.x, enemy.y)

            if (distance <= this.currentRange) {
                return enemy
            }
        }

        return null
    }
}
