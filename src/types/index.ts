export type SoundKey
    = 'actionMusic'
    | 'arrowFlySound'
    | 'arrowHitSound'
    | 'buildingCompletedSound'
    | 'buildingHitSound'
    | 'magicFlySound'
    | 'magicHitSound'
    | 'buttonClick'
    | 'menu'
    | 'buttonHover'

export type ImageKey
    = 'arrowTowerButton'
    | 'spawner'
    | 'map'
    | 'castle'
    | 'arrowProjectile'
    | 'magicBallProjectile'
    | 'cannonBallProjectile'
    | 'iceShardProjectile'
    | 'fireBallProjectile'
    | 'magicTowerButton'
    | 'cannonTowerButton'
    | 'iceTowerButton'
    | 'fireTowerButton'
    | 'goldFarmButton'
    | 'bg'
    | 'btn'
    | 'btnPressed'
    | 'copy'
    | 'logo'
    | 'refresh'

export type SpriteKey
    = 'zombieWalk'
    | 'zombieDie'
    | 'zombieAttack'
    | 'zombieFemaleWalk'
    | 'zombieFemaleDie'
    | 'zombieFemaleAttack'
    | 'arrowTowerIdle'
    | 'magicTowerIdle'
    | 'cannonTowerIdle'
    | 'iceTowerIdle'
    | 'fireTowerIdle'
    | 'goldFarmIdle'

export type EnemySpriteKeys = {
    walk: SpriteKey
    die: SpriteKey
    attack: SpriteKey
}

export type EnemyAnimationKeys = {
    walk: 'enemyWalk',
    die: 'enemyDie',
    attack: 'enemyAttack',
}

export type SceneKey =
    | 'GameScene'
    | 'StartScene'
    | 'LoadingScene'
    | 'LevelSelectScene'