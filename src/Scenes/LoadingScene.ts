import Phaser from 'phaser'
import ZombieEnemy from '@/Models/Enemy/ZombieEnemy'
import FemaleZombieEnemy from '@/Models/Enemy/FemaleZombieEnemy'
import { scene, WIDTH, HEIGHT } from '@/config'
import colors from '@/modules/colors'

export default class LoadingScene extends Phaser.Scene {
    public constructor() {
        super(scene.LoadingScene)
    }

    public preload() {
        this.createLoadingScreen()

        this.load.setPath('assets')

        this.load
            .image('bg', 'start-screen.png')
            .image('btn', 'play-button.png')
            .image('btnPressed', 'play-button-pressed.png')
            .image('copy', 'copyright.png')
            .image('logo', 'logo.png')
            .image('map', 'map.png')
            .image('castle', 'castle.png')
            .image('refresh', 'refresh.png')
            .image('arrowTowerButton', 'towers/arrow-icon.png')
            .image('magicTowerButton', 'towers/magic-icon.png')
            .image('goldFarmButton', 'towers/gold-farm-icon.png')
            .image('cannonTowerButton', 'towers/cannon-icon.png')
            .image('iceTowerButton', 'towers/ice-icon.png')
            .image('fireTowerButton', 'towers/fire-icon.png')
            .image('arrowProjectile', 'towers/projectiles/arrow.png')
            .image('magicBallProjectile', 'towers/projectiles/magic-ball.png')
            .image('cannonBallProjectile', 'towers/projectiles/cannon-ball.png')
            .image('iceShardProjectile', 'towers/projectiles/ice-shard.png')
            .image('fireBallProjectile', 'towers/projectiles/fire-ball.png')
            .image('spawner', 'towers/tower-placeholder.png')
            // Load audio
            .audio('buttonClick', 'sounds/button-click.mp3')
            .audio('menu', 'sounds/music/menu.mp3')
            .audio('buttonHover', 'sounds/button-hover.mp3')
            .audio('actionMusic', 'sounds/music/action.mp3')
            .audio('arrowFlySound', 'sounds/arrow-fly.mp3')
            .audio('arrowHitSound', 'sounds/arrow-hit.mp3')
            .audio('magicFlySound', 'sounds/magic-fly.mp3')
            .audio('magicHitSound', 'sounds/magic-hit.mp3')
            .audio('buildingCompletedSound', 'sounds/building-completed.mp3')
            .audio('buildingHitSound', 'sounds/building-hit.mp3')
            // Load spritesheets
            .spritesheet('arrowTowerIdle', 'towers/arrow-tower.png', {
                frameWidth: 125,
                frameHeight: 150,
            })
            .spritesheet('magicTowerIdle', 'towers/magic-tower.png', {
                frameWidth: 125,
                frameHeight: 150,
            })
            .spritesheet('cannonTowerIdle', 'towers/cannon-tower.png', {
                frameWidth: 125,
                frameHeight: 150,
            })
            .spritesheet('iceTowerIdle', 'towers/ice-tower.png', {
                frameWidth: 125,
                frameHeight: 150,
            })
            .spritesheet('fireTowerIdle', 'towers/fire-tower.png', {
                frameWidth: 125,
                frameHeight: 150,
            })
            .spritesheet(ZombieEnemy.spriteKeys.walk, 'enemies/1.zombie/walk.png', {
                frameWidth: 107.5,
                frameHeight: 130,
            })
            .spritesheet(ZombieEnemy.spriteKeys.die, 'enemies/1.zombie/die.png', {
                frameWidth: 165.5,
                frameHeight: 130,
            })
            .spritesheet(ZombieEnemy.spriteKeys.attack, 'enemies/1.zombie/attack.png', {
                frameWidth: 104,
                frameHeight: 130,
            })
            // Female zombie (разные размеры кадров!)
            // walk: 1176px / 10 кадров = 117.6
            .spritesheet(FemaleZombieEnemy.spriteKeys.walk, 'enemies/2.zombie-female/walk.png', {
                frameWidth: 117.6,
                frameHeight: 130,
            })
            // die: 1702px / 12 кадров = 141.83
            .spritesheet(FemaleZombieEnemy.spriteKeys.die, 'enemies/2.zombie-female/die.png', {
                frameWidth: 141.83,
                frameHeight: 130,
            })
            // attack: 941px / 8 кадров = 117.625
            .spritesheet(FemaleZombieEnemy.spriteKeys.attack, 'enemies/2.zombie-female/attack.png', {
                frameWidth: 117.625,
                frameHeight: 130,
            })
    }

    public create(): void {
        this.scene.start(scene.StartScene)
    }

    private createLoadingScreen(): void {
        this.add.rectangle(0, 0, WIDTH, HEIGHT, colors.darkGreen)
            .setOrigin(0, 0)

        this.add.text(WIDTH / 2, HEIGHT / 2, 'Loading...', {
            fontSize: '50px',
            color: '#fff',
        })
            .setOrigin(0.5)
            .setDepth(1)
    }
}