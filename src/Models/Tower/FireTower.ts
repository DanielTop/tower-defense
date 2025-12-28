import Tower from '@/Models/Tower/Tower'
import Enemy from '@/Models/Enemy/Enemy'
import FireProjectile from '@/Models/Projectiles/FireProjectile'
import GameScene from '@/Scenes/GameScene'

// Fire Tower - средняя скорость, хороший урон
const spriteKey = 'fireTowerIdle' as const

export default class FireTower extends Tower {
    public static readonly price = 40
    public static readonly range = 380

    constructor(
        scene: GameScene,
        x: number,
        y: number,
        enemies: Enemy[],
        projectile: FireProjectile,
    ) {
        super(
            scene,
            x,
            y,
            spriteKey,
            enemies,
            projectile,
            FireTower.range,
            FireTower.price,
        )
    }

    public static spawn(scene: GameScene, x: number, y: number, enemies: Enemy[]): FireTower {
        const projectile = FireProjectile.spawn(scene, x, y)
        const tower = new FireTower(scene, x, y, enemies, projectile)

        tower.create()

        return tower
    }
}
