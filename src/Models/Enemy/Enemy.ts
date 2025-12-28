import type { EnemySpriteKeys } from '@/types'
import Phaser from 'phaser'
import ememyPathLines from '@/modules/ememyPathLines'
import HealthBar from '@/Models/HealthBar'
import GameScene from '@/Scenes/GameScene'
import { events } from '@/config'

const hideCorpseDelay = 3000

export interface EnemyConfig {
    maxHealth?: number
    speed?: number
    scale?: number
    tint?: number
    armor?: number // Снижение урона (0-100%)
    flying?: boolean // Летающий враг
}

export default class Enemy extends Phaser.GameObjects.Sprite {
    private currPathIndex = 0
    private rand: number
    private health: number
    private maxHealth: number
    private baseSpeed: number
    private speed: number
    private healthBar: HealthBar
    private isAttacking: boolean = false
    private isDead: boolean = false
    private path
    private animKeys: { walk: string, die: string, attack: string }
    protected enemyScale: number
    protected tintColor?: number
    protected armor: number = 0 // % снижения урона
    protected isFlying: boolean = false

    // Эффекты
    private slowEndTime: number = 0
    private slowMultiplier: number = 1
    private burnEndTime: number = 0
    private burnDamage: number = 0
    private burnTickTime: number = 0
    private statusEffects: Phaser.GameObjects.Graphics | null = null

    public constructor(
        public readonly scene: GameScene,
        public x: number,
        public y: number,
        public readonly zIndex: number,
        public readonly spriteKeys: EnemySpriteKeys,
        public readonly price: number,
        config?: EnemyConfig
    ) {
        super(scene, x, y, spriteKeys.walk)

        this.maxHealth = config?.maxHealth ?? 100
        this.health = this.maxHealth
        this.baseSpeed = config?.speed ?? 1
        this.speed = this.baseSpeed
        this.enemyScale = config?.scale ?? 1
        this.tintColor = config?.tint
        this.armor = config?.armor ?? 0
        this.isFlying = config?.flying ?? false

        this.rand = Math.floor(Math.random() * 200)
        this.path = ememyPathLines(this.rand)

        this.healthBar = new HealthBar(this, this.maxHealth)

        // Уникальные ключи анимаций для каждого типа спрайта
        this.animKeys = {
            walk: `${spriteKeys.walk}_walk`,
            die: `${spriteKeys.die}_die`,
            attack: `${spriteKeys.attack}_attack`,
        }
    }

    private shadow: Phaser.GameObjects.Ellipse | null = null

    public create(): void {
        this.setPosition(this.x, this.y)
        this.setInteractive()
        this.setDepth(this.zIndex)
        this.setVisible(true)
        this.setScale(this.enemyScale)

        if (this.tintColor) {
            this.setTint(this.tintColor)
        }

        // Летающие враги парят выше и имеют тень
        if (this.isFlying) {
            this.shadow = this.scene.add.ellipse(this.x, this.y + 40, 30, 10, 0x000000, 0.3)
            this.shadow.setDepth(0)
        }

        this.createAnimations()

        this.scene.add.existing(this)
        this.scene.physics.world.enable(this)
    }

    public hitEnemy(damage: number): void {
        if (this.isDead) return

        // Броня снижает урон
        const reducedDamage = damage * (1 - this.armor / 100)
        this.health -= reducedDamage

        // Визуальный эффект брони
        if (this.armor > 0 && reducedDamage < damage) {
            this.showArmorEffect()
        }

        if (this.health <= 0) {
            this.health = 0
            this.die()
        }
    }

    private showArmorEffect(): void {
        // Маленький щит когда броня поглощает урон
        const shield = this.scene.add.circle(
            this.x,
            this.y - 30,
            10,
            0x888888,
            0.6
        )
        shield.setDepth(this.zIndex + 1)

        this.scene.tweens.add({
            targets: shield,
            alpha: 0,
            scale: 1.5,
            duration: 200,
            onComplete: () => shield.destroy(),
        })
    }

    // Геттер для проверки летающий ли враг
    public get flying(): boolean {
        return this.isFlying
    }

    private die(): void {
        if (this.isDead) return

        this.isDead = true

        // Сразу удаляем healthbar
        this.healthBar.destroy()

        // Удаляем индикаторы эффектов
        if (this.statusEffects) {
            this.statusEffects.destroy()
            this.statusEffects = null
        }

        // Удаляем тень для летающих
        if (this.shadow) {
            this.shadow.destroy()
            this.shadow = null
        }

        // Останавливаем физику
        const body = this.body as Phaser.Physics.Arcade.Body
        if (body) {
            body.setVelocity(0, 0)
            body.enable = false
        }

        // Проигрываем анимацию смерти
        this.anims.stop()
        this.anims.play(this.animKeys.die, true)

        // Награда
        this.scene.events.emit(events.enemyKilled, this.price)

        // Удаляем через время
        this.scene.time.delayedCall(hideCorpseDelay, () => {
            this.destroy()
        })
    }

    public isAlive(): boolean {
        return this.health > 0 && !this.isDead
    }

    // Применить замедление
    public applySlow(duration: number, multiplier: number): void {
        if (this.isDead) return

        const endTime = this.scene.time.now + duration
        // Берём более сильное замедление
        if (endTime > this.slowEndTime || multiplier < this.slowMultiplier) {
            this.slowEndTime = endTime
            this.slowMultiplier = multiplier
        }
    }

    // Применить горение
    public applyBurn(duration: number, damagePerTick: number): void {
        if (this.isDead) return

        this.burnEndTime = this.scene.time.now + duration
        this.burnDamage = damagePerTick
    }

    private updateEffects(): void {
        const now = this.scene.time.now

        // Обновляем замедление
        if (now < this.slowEndTime) {
            this.speed = Math.max(1, Math.floor(this.baseSpeed * this.slowMultiplier))
            // Синий оттенок при замедлении
            if (!this.tintColor) {
                this.setTint(0x8888ff)
            }
        } else {
            this.speed = this.baseSpeed
            this.slowMultiplier = 1
            if (!this.tintColor) {
                this.clearTint()
            }
        }

        // Обновляем горение
        if (now < this.burnEndTime) {
            // Наносим урон каждые 500мс
            if (now - this.burnTickTime >= 500) {
                this.burnTickTime = now
                this.hitEnemy(this.burnDamage)

                // Визуальный эффект горения
                this.createBurnEffect()
            }
            // Оранжевый оттенок при горении (перекрывает замедление)
            this.setTint(0xff6600)
        } else if (now >= this.slowEndTime && !this.tintColor) {
            this.clearTint()
        }

        // Рисуем индикаторы эффектов
        this.drawStatusEffects()
    }

    private createBurnEffect(): void {
        // Маленькие частицы огня
        for (let i = 0; i < 3; i++) {
            const offsetX = Phaser.Math.Between(-15, 15)
            const offsetY = Phaser.Math.Between(-20, 0)

            const flame = this.scene.add.circle(
                this.x + offsetX,
                this.y + offsetY,
                Phaser.Math.Between(3, 6),
                Phaser.Math.Between(0xff4400, 0xffff00),
                0.8
            )
            flame.setDepth(this.zIndex + 1)

            this.scene.tweens.add({
                targets: flame,
                y: flame.y - 20,
                alpha: 0,
                scale: 0.5,
                duration: 300,
                onComplete: () => flame.destroy(),
            })
        }
    }

    private drawStatusEffects(): void {
        const now = this.scene.time.now

        if (!this.statusEffects) {
            this.statusEffects = this.scene.add.graphics()
        }

        this.statusEffects.clear()

        // Индикатор замедления (снежинка/кристалл)
        if (now < this.slowEndTime) {
            this.statusEffects.fillStyle(0x00ffff, 0.8)
            this.statusEffects.fillCircle(this.x - 20, this.y - 60, 5)
        }

        // Индикатор горения (огонёк)
        if (now < this.burnEndTime) {
            this.statusEffects.fillStyle(0xff4400, 0.8)
            this.statusEffects.fillCircle(this.x + 20, this.y - 60, 5)
        }

        this.statusEffects.setDepth(101)
    }

    public update(): void {
        if (this.isDead) {
            return
        }

        // Обновляем эффекты
        this.updateEffects()

        // Двигаемся несколько раз в зависимости от скорости
        for (let i = 0; i < this.speed; i++) {
            this.move()
        }
        this.healthBar.draw(this.health, this.maxHealth)
    }

    private playHitCastleSound(): void {
        this.scene.sound.play('buildingHitSound', { volume: .1 })

        const intervalId = setInterval(() => {
            if (this.isDead) {
                clearInterval(intervalId)
                return
            }

            this.scene.sound.play('buildingHitSound', { volume: .1 })
        }, 700)
    }

    private attackTheCastle(): void {
        if (this.isAttacking || this.isDead) {
            return
        }

        this.isAttacking = true
        this.anims.play(this.animKeys.attack, true)
        this.playHitCastleSound()
    }

    private move(): void {
        if (this.isDead) {
            return
        }

        if (!this.path[this.currPathIndex]) {
            this.attackTheCastle()
            return
        }

        this.anims.play(this.animKeys.walk, true)

        const { x: targetX, y: targetY, look } = this.path[this.currPathIndex]

        let newX = this.x
        let newY = this.y

        if (targetX > this.x) {
            newX++
        } else if (targetX < this.x) {
            newX--
        }

        if (targetY > this.y) {
            newY++
        } else if (targetY < this.y) {
            newY--
        }

        // Используем setPosition для правильного обновления
        this.setPosition(newX, newY)

        // Обновляем позицию тени для летающих
        if (this.shadow) {
            this.shadow.setPosition(newX, newY + 40)
        }

        if (look === 'l') {
            this.setFlipX(true)
        } else if (look === 'r') {
            this.setFlipX(false)
        }

        if (targetX === this.x && targetY === this.y) {
            this.currPathIndex++
        }
    }

    private createAnimations(): void {
        if (!this.scene.anims.exists(this.animKeys.walk)) {
            this.scene.anims.create({
                key: this.animKeys.walk,
                frames: this.scene.anims.generateFrameNumbers(this.spriteKeys.walk, {
                    start: 0,
                    end: 9,
                }),
                frameRate: 12,
                repeat: -1,
            })
        }

        if (!this.scene.anims.exists(this.animKeys.die)) {
            this.scene.anims.create({
                key: this.animKeys.die,
                frames: this.scene.anims.generateFrameNumbers(this.spriteKeys.die, {
                    start: 0,
                    end: 11,
                }),
                frameRate: 12,
                repeat: 0,
            })
        }

        if (!this.scene.anims.exists(this.animKeys.attack)) {
            this.scene.anims.create({
                key: this.animKeys.attack,
                frames: this.scene.anims.generateFrameNumbers(this.spriteKeys.attack, {
                    start: 0,
                    end: 7,
                }),
                frameRate: 12,
                repeat: -1,
            })
        }
    }
}
