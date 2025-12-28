import Projectile from '@/Models/Projectiles/Projectile'
import Enemy from '@/Models/Enemy/Enemy'
import GameScene from '@/Scenes/GameScene'

const imageKey = 'fireBallProjectile' as const
const BURN_DURATION = 4000 // 4 секунды горения
const BURN_DAMAGE_PER_TICK = 8 // урон каждые 500мс

export default class FireProjectile extends Projectile {
    public static readonly damage = 45
    public static readonly shotDelay = 1500

    public constructor(scene: GameScene, x: number, y: number) {
        super(
            scene,
            x,
            y,
            imageKey,
            FireProjectile.shotDelay,
            FireProjectile.damage,
            'magicFlySound',
            'magicHitSound',
        )
    }

    protected onHit(enemy: Enemy, damage: number): void {
        // Наносим урон
        enemy.hitEnemy(damage)

        // Применяем горение
        enemy.applyBurn(BURN_DURATION, BURN_DAMAGE_PER_TICK)

        // Визуальный эффект вспышки
        this.createFireEffect(enemy.x, enemy.y)
    }

    private createFireEffect(x: number, y: number): void {
        // Огненная вспышка
        const flash = this.scene.add.circle(x, y, 15, 0xff4400, 0.9)
        flash.setDepth(1000)

        this.scene.tweens.add({
            targets: flash,
            radius: 40,
            alpha: 0,
            duration: 200,
            onComplete: () => flash.destroy(),
        })

        // Искры
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2
            const spark = this.scene.add.circle(
                x,
                y,
                3,
                0xffff00,
                1
            )
            spark.setDepth(1001)

            const targetX = x + Math.cos(angle) * 40
            const targetY = y + Math.sin(angle) * 40

            this.scene.tweens.add({
                targets: spark,
                x: targetX,
                y: targetY,
                alpha: 0,
                duration: 300,
                ease: 'Power2',
                onComplete: () => spark.destroy(),
            })
        }
    }

    public static spawn(scene: GameScene, x: number, y: number): FireProjectile {
        const projectile = new FireProjectile(scene, x, y)
        projectile.create()

        return projectile
    }
}
