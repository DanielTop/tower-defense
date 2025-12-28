import Tower from '@/Models/Tower/Tower'
import Enemy from '@/Models/Enemy/Enemy'
import IceProjectile from '@/Models/Projectiles/IceProjectile'
import GameScene from '@/Scenes/GameScene'

// Ice Tower - быстрая стрельба, малый урон
const spriteKey = 'iceTowerIdle' as const

export default class IceTower extends Tower {
    public static readonly price = 20
    public static readonly range = 400

    constructor(
        scene: GameScene,
        x: number,
        y: number,
        enemies: Enemy[],
        projectile: IceProjectile,
    ) {
        super(
            scene,
            x,
            y,
            spriteKey,
            enemies,
            projectile,
            IceTower.range,
            IceTower.price,
        )
    }

    public static spawn(scene: GameScene, x: number, y: number, enemies: Enemy[]): IceTower {
        const projectile = IceProjectile.spawn(scene, x, y)
        const tower = new IceTower(scene, x, y, enemies, projectile)

        tower.create()

        return tower
    }
}
