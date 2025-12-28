import Projectile from '@/Models/Projectiles/Projectile'
import Enemy from '@/Models/Enemy/Enemy'
import GameScene from '@/Scenes/GameScene'

const imageKey = 'iceShardProjectile' as const
const SLOW_DURATION = 3000 // 3 секунды замедления
const SLOW_MULTIPLIER = 0.5 // скорость уменьшается вдвое

export default class IceProjectile extends Projectile {
    public static readonly damage = 15
    public static readonly shotDelay = 800 // быстрая стрельба

    public constructor(scene: GameScene, x: number, y: number) {
        super(
            scene,
            x,
            y,
            imageKey,
            IceProjectile.shotDelay,
            IceProjectile.damage,
            'magicFlySound',
            'magicHitSound',
        )
    }

    protected onHit(enemy: Enemy, damage: number): void {
        // Наносим урон
        enemy.hitEnemy(damage)

        // Применяем замедление
        enemy.applySlow(SLOW_DURATION, SLOW_MULTIPLIER)

        // Визуальный эффект заморозки
        this.createFreezeEffect(enemy.x, enemy.y)
    }

    private createFreezeEffect(x: number, y: number): void {
        // Кристаллы льда
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2
            const offsetX = Math.cos(angle) * 20
            const offsetY = Math.sin(angle) * 20

            const crystal = this.scene.add.rectangle(
                x + offsetX,
                y + offsetY,
                4,
                10,
                0x88ddff,
                0.8
            )
            crystal.setRotation(angle)
            crystal.setDepth(1000)

            this.scene.tweens.add({
                targets: crystal,
                x: x + offsetX * 2,
                y: y + offsetY * 2,
                alpha: 0,
                scale: 0.5,
                duration: 400,
                onComplete: () => crystal.destroy(),
            })
        }
    }

    public static spawn(scene: GameScene, x: number, y: number): IceProjectile {
        const projectile = new IceProjectile(scene, x, y)
        projectile.create()

        return projectile
    }
}
