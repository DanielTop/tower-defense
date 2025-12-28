import Tower from '@/Models/Tower/Tower'
import Enemy from '@/Models/Enemy/Enemy'
import CannonProjectile from '@/Models/Projectiles/CannonProjectile'
import GameScene from '@/Scenes/GameScene'

// Cannon Tower - мощная но медленная башня
const spriteKey = 'cannonTowerIdle' as const

export default class CannonTower extends Tower {
    public static readonly price = 50
    public static readonly range = 350

    constructor(
        scene: GameScene,
        x: number,
        y: number,
        enemies: Enemy[],
        projectile: CannonProjectile,
    ) {
        super(
            scene,
            x,
            y,
            spriteKey,
            enemies,
            projectile,
            CannonTower.range,
            CannonTower.price,
        )
        // Пушка не может атаковать летающих врагов
        this.canTargetFlying = false
    }

    public static spawn(scene: GameScene, x: number, y: number, enemies: Enemy[]): CannonTower {
        const projectile = CannonProjectile.spawn(scene, x, y)
        const tower = new CannonTower(scene, x, y, enemies, projectile)

        tower.create()

        return tower
    }
}
