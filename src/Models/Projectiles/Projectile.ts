import type { ImageKey, SoundKey } from '@/types'
import Enemy from '@/Models/Enemy/Enemy'
import Tower from '@/Models/Tower/Tower'
import GameScene from '@/Scenes/GameScene'

const MAX_FLIGHT_TIME = 3000 // максимальное время полёта снаряда в мс

export default class Projectile extends Phaser.GameObjects.Image {
    public isShooting: boolean = false
    private lastShotTime: number = 0
    private shotStartTime: number = 0
    public baseDamage: number
    private currentDamage: number
    private currentTarget: Enemy | null = null
    private currentOverlap: Phaser.Physics.Arcade.Collider | null = null

    public constructor(
        public readonly scene: GameScene,
        public x: number,
        public y: number,
        public readonly imageKey: ImageKey,
        public readonly shotDelay: number,
        damage: number,
        public readonly flySound: SoundKey,
        public readonly hitSound: SoundKey,
    ) {
        super(scene, x, y, imageKey)
        this.baseDamage = damage
        this.currentDamage = damage
    }

    public upgradeDamage(level: number): void {
        this.currentDamage = this.baseDamage * (1 + (level - 1) * 0.5)
    }

    public create(): void {
        this.setPosition(this.x, this.y)
        this.setInteractive()
        this.setDepth(99999)
        this.setVisible(false)

        this.scene.physics.world.enable(this)
        this.scene.add.existing(this)

        // Периодическая проверка на застрявшие снаряды
        this.scene.time.addEvent({
            delay: 1000,
            callback: () => {
                if (this.isShooting) {
                    this.checkAndResetIfNeeded(this.scene.time.now)
                }
            },
            loop: true,
        })
    }

    public shoot(enemy: Enemy, tower: Tower): void {
        const currentTime = this.scene.time.now
        const timeDiff = currentTime - this.lastShotTime
        const canShoot = timeDiff >= this.shotDelay

        // Проверяем, не нужно ли сбросить снаряд
        this.checkAndResetIfNeeded(currentTime)

        this.alignProjectile(enemy)

        if (this.isOutOfBound()) {
            this.resetProjectile()
            return
        }

        if (this.isShooting || !enemy.isAlive() || !canShoot) {
            return
        }

        this.setVisible(true)
        this.scene.sound.play(this.flySound, { volume: 0.1 })
        this.lastShotTime = currentTime
        this.shotStartTime = currentTime
        this.currentTarget = enemy

        this.setPosition(tower.x, tower.y - 60)

        this.scene.physics.moveToObject(this, enemy, 800)
        this.isShooting = true

        // Удаляем старый overlap если есть
        if (this.currentOverlap) {
            this.currentOverlap.destroy()
            this.currentOverlap = null
        }

        this.currentOverlap = this.scene.physics.add.overlap(this, enemy, () => {
            if (!enemy.isAlive()) {
                this.resetProjectile()
                return
            }

            this.scene.sound.play(this.hitSound, { volume: 1.1 })

            this.onHit(enemy, this.currentDamage)

            this.resetProjectile()
        })
    }

    // Переопределяемый метод для эффектов при попадании
    protected onHit(enemy: Enemy, damage: number): void {
        enemy.hitEnemy(damage)
    }

    public get currentDamageValue(): number {
        return this.currentDamage
    }

    private checkAndResetIfNeeded(currentTime: number): void {
        if (!this.isShooting) return

        // Сбрасываем если снаряд летит слишком долго (с учётом игровой скорости)
        const gameSpeed = this.scene.getGameSpeed?.() || 1
        const adjustedMaxTime = MAX_FLIGHT_TIME / gameSpeed
        if (currentTime - this.shotStartTime > adjustedMaxTime) {
            this.resetProjectile()
            return
        }

        // Сбрасываем если цель умерла или уничтожена
        if (this.currentTarget) {
            if (!this.currentTarget.active || !this.currentTarget.isAlive()) {
                this.resetProjectile()
                return
            }
        }

        // Сбрасываем если вылетел за границы
        if (this.isOutOfBound()) {
            this.resetProjectile()
            return
        }

        // Дополнительная проверка - если снаряд не двигается
        const body = this.body as Phaser.Physics.Arcade.Body
        if (body && body.velocity.x === 0 && body.velocity.y === 0) {
            this.resetProjectile()
            return
        }
    }

    private resetProjectile(): void {
        this.isShooting = false
        this.setVisible(false)
        this.currentTarget = null

        // Останавливаем движение
        const body = this.body as Phaser.Physics.Arcade.Body
        if (body) {
            body.setVelocity(0, 0)
        }

        // Удаляем overlap
        if (this.currentOverlap) {
            this.currentOverlap.destroy()
            this.currentOverlap = null
        }
    }

    private isOutOfBound(): boolean {
        const { width, height } = this.scene.game.canvas
        return this.y < 0 || this.y > height || this.x < 0 || this.x > width
    }

    private alignProjectile(enemy: Enemy): void {
        if (this.isOutOfBound()) {
            return
        }

        const angle = Phaser.Math.Angle.Between(this.x, this.y, enemy.x, enemy.y)
        this.setRotation(angle + 44.7)
    }
}
