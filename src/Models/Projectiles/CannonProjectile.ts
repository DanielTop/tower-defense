import Projectile from '@/Models/Projectiles/Projectile'
import Enemy from '@/Models/Enemy/Enemy'
import GameScene from '@/Scenes/GameScene'
import Phaser from 'phaser'

const imageKey = 'cannonBallProjectile' as const
const AOE_RADIUS = 100 // радиус взрыва

export default class CannonProjectile extends Projectile {
    public static readonly damage = 80
    public static readonly shotDelay = 2500 // медленная но мощная

    public constructor(scene: GameScene, x: number, y: number) {
        super(
            scene,
            x,
            y,
            imageKey,
            CannonProjectile.shotDelay,
            CannonProjectile.damage,
            'arrowFlySound',
            'arrowHitSound',
        )
    }

    protected onHit(enemy: Enemy, damage: number): void {
        // Визуальный эффект взрыва
        this.createExplosionEffect(enemy.x, enemy.y)

        // Получаем всех врагов и наносим урон в радиусе
        const enemies = this.scene.getEnemies()

        for (const target of enemies) {
            if (!target.isAlive()) continue

            const distance = Phaser.Math.Distance.Between(enemy.x, enemy.y, target.x, target.y)

            if (distance <= AOE_RADIUS) {
                // Урон уменьшается с расстоянием (от 100% до 50%)
                const damageMultiplier = 1 - (distance / AOE_RADIUS) * 0.5
                target.hitEnemy(damage * damageMultiplier)
            }
        }
    }

    private createExplosionEffect(x: number, y: number): void {
        // Круг взрыва
        const explosion = this.scene.add.circle(x, y, 10, 0xff6600, 0.8)
        explosion.setDepth(1000)

        // Анимация расширения и исчезновения
        this.scene.tweens.add({
            targets: explosion,
            radius: AOE_RADIUS,
            alpha: 0,
            duration: 300,
            ease: 'Power2',
            onUpdate: () => {
                explosion.setRadius(explosion.radius)
            },
            onComplete: () => explosion.destroy(),
        })

        // Внутреннее кольцо
        const innerRing = this.scene.add.circle(x, y, 5, 0xffff00, 1)
        innerRing.setDepth(1001)

        this.scene.tweens.add({
            targets: innerRing,
            radius: AOE_RADIUS * 0.5,
            alpha: 0,
            duration: 200,
            ease: 'Power2',
            onComplete: () => innerRing.destroy(),
        })
    }

    public static spawn(scene: GameScene, x: number, y: number): CannonProjectile {
        const projectile = new CannonProjectile(scene, x, y)
        projectile.create()

        return projectile
    }
}
